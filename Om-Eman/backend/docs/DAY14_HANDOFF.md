# Day 14 Handoff — Day 13 Backend Completion

Status: Day 13 backend contract handoff. G8 is OWNER ACCEPTED with the recorded
test-only evidence and limitations; G9 documentation review is complete pending
owner review. This document is the frontend contract for Day 14 admin order
operations screens. It does not imply Production Readiness.

It describes the code as it exists after G7. G8 did not change API behavior,
Prisma schema, dependencies, environment variables, or source code.

## 1. Ground Rules

- Base path is `/api`; all examples below include it.
- Send `Authorization: Bearer <employee-token>` on every protected request.
- The dashboard JWT remains httpOnly-cookie only. Never put the employee token in
  localStorage or expose it to client components.
- Day 14 must call the new backend through the dashboard's closed server proxy.
  `frontend/lib/server/admin/routeTable.ts` currently allows only auth, products,
  packages, catalog, images, and uploads. It does **not** allow order operations
  or admin views yet. Add explicit proxy routes, Zod schemas, and `dashboardApi`
  methods before wiring the UI.
- Success envelope:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {},
  "meta": {}
}
```

`meta` is present only for paginated responses. Pagination meta is exactly
`{ page, limit, total, totalPages, hasNextPage, hasPreviousPage }`, with
`limit` capped at 100.

- Failure envelope:

```json
{
  "success": false,
  "message": "Human readable message",
  "code": "MACHINE_CODE",
  "details": {}
}
```

`details` appears for validation errors. Branch UI behavior on HTTP status plus
`code`, not on `message`.

- Money is serialized as a decimal string. Dates are ISO-8601 date-time strings.
- Do not use generated CRUD endpoints for order lifecycle actions. They bypass
  audit/status-history behavior and deliberately do not expose the same contract.

## 2. Endpoints For Day 14

| Method | Endpoint | Roles | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | public | Employee login |
| `GET` | `/api/auth/me` | any authenticated employee | Session identity |
| `GET` | `/api/orders` | any authenticated employee | Order list, raw fields |
| `GET` | `/api/admin-views/orders` | OWNER, ADMIN, STAFF | Admin order queue (filters/search/pagination) |
| `GET` | `/api/admin-views/orders/:id` | OWNER, ADMIN, STAFF | Admin order detail |
| `GET` | `/api/admin-views/products` | OWNER, ADMIN, STAFF | Admin product picker/list |
| `GET` | `/api/shipping-carriers` | any authenticated employee | Carrier picker |
| `POST` | `/api/orders/:id/status` | OWNER, ADMIN | Manual order status action |
| `POST` | `/api/payments/:id/confirm` | OWNER, ADMIN | Confirm payment |
| `POST` | `/api/payments/:id/reject` | OWNER, ADMIN | Reject payment |
| `POST` | `/api/shipments` | OWNER, ADMIN | Create shipment |
| `POST` | `/api/shipments/:id/status` | OWNER, ADMIN | Advance shipment |
| `POST` | `/api/shipments/:id/cod-settlement` | OWNER, ADMIN | Settle COD |
| `POST` | `/api/invoices` | OWNER, ADMIN | Issue invoice |
| `POST` | `/api/invoices/:id/void` | OWNER, ADMIN | Void invoice |

`STAFF` is read-only. Every mutating action above returns 403 `FORBIDDEN` for
STAFF before validation or service logic. `POST /api/shipments` and
`POST /api/invoices` return HTTP 201; the other successful actions return 200.

Use `/api/admin-views/orders/:id` for the Day 14 order detail screen. The generic
`GET /api/orders/:id` returns the raw order row, including `trackingToken`,
`internalNotes`, client metadata, and attribution fields. Do not bind the admin
detail UI to the raw generated endpoint.

`GET /api/admin-views/orders/:id` hides payments from STAFF by returning an empty
`payments` array. OWNER/ADMIN receive the payment list.

## 3. Authentication

### `POST /api/auth/login`

Request:

```json
{
  "email": "employee@example.com",
  "password": "plain-text-password"
}
```

Response `data`:

```json
{
  "employee": {
    "id": "cuid",
    "fullName": "Employee Name",
    "email": "employee@example.com",
    "phone": "01000000000",
    "role": "OWNER"
  },
  "token": "jwt"
}
```

Error codes: 400 `VALIDATION_ERROR`; 401 `INVALID_CREDENTIALS` or
`EMPLOYEE_DISABLED`.

### `GET /api/auth/me`

Response `data` is `{ employee }` with the same employee shape.

Auth error codes: 401 `TOKEN_MISSING`, `TOKEN_INVALID`, `TOKEN_EXPIRED`,
`EMPLOYEE_UNAVAILABLE`.

## 4. Order List

### `GET /api/orders`

This is the existing generic list. It is not an admin aggregate and returns raw
order rows. It is acceptable for a list table if the columns match raw fields,
but use the admin view for detail.

Query parameters:

- `q` — case-insensitive search over id, orderNumber, trackingToken, customerId,
  cancelReason, customerNotes, internalNotes, fbp, fbc, clientIp,
  clientUserAgent, and eventSourceUrl.
- `status` — one order status.
- `paymentStatus` — one payment status.
- `customerId` — exact customer id.
- `createdFrom`, `createdTo` — ISO date-time bounds.
- `page` default `1`.
- `limit` default `20`, maximum `100`.
- `sortBy` default `createdAt`.
- `sortOrder` `asc` or `desc`, default `desc`.

Response is paginated. Each item is the raw order shape:

```text
id, orderNumber, trackingToken, customerId, status, paymentStatus,
placedAt, confirmedAt, preparedAt, shippedAt, deliveredAt, canceledAt,
cancelReason, subtotal, discountTotal, shippingTotal, taxTotal, grandTotal,
customerNotes, internalNotes, fbp, fbc, clientIp, clientUserAgent,
eventSourceUrl, createdAt, updatedAt
```

Do not display or persist `trackingToken`, `internalNotes`, `clientIp`,
`clientUserAgent`, `fbp`, `fbc`, or `eventSourceUrl` in the admin UI.

## 5. Admin Order Detail

### `GET /api/admin-views/orders/:id`

Errors: 401 auth codes; 403 `FORBIDDEN`; 404 `ORDER_NOT_FOUND`; 400
`VALIDATION_ERROR`.

Response `data`:

```text
order {
  id, orderNumber, status, paymentStatus,
  placedAt, confirmedAt, preparedAt, shippedAt, deliveredAt, canceledAt,
  cancelReason,
  subtotal, discountTotal, shippingTotal, taxTotal, grandTotal,
  originalShippingTotal, couponDiscount,
  onlinePaymentProductDiscount, onlinePaymentShippingDiscount,
  freeShippingDiscount, taxableSubtotal, totalSavings,
  pricingConfigVersion, pricingSnapshotAt, incentiveSnapshot,
  customerNotes, createdAt, updatedAt
}
customer {
  id, firstName, lastName, phone, email, isGuest
}
items[] {
  id, productId, productPackageId,
  productNameArSnapshot, productNameEnSnapshot,
  packageNameArSnapshot, packageNameEnSnapshot,
  skuSnapshot,
  quantity, unitPrice, discountAmount, taxRateSnapshot, taxAmount, lineTotal,
  bundleSnapshot, createdAt, updatedAt
}
address | null {
  id, recipientName, phone, governorate, city, district,
  street, building, floor, landmark, latitude, longitude
}
payments[] {
  id, method, status, amount,
  proofImageUrl, proofUploadedAt, confirmedAt, confirmedByEmployeeId,
  rejectionReason, transactionReference, notes, createdAt, updatedAt
}
shipments[] {
  id, shipmentNumber, carrierId, trackingNumber, status,
  expectedCost, actualCost, codAmount, codCollected,
  codSettledAt, codSettlementReference,
  shippedAt, deliveredAt, etaMinDays, etaMaxDays, notes,
  createdAt, updatedAt,
  statusHistory[] {
    id, fromStatus, toStatus, changedByEmployeeId, notes, createdAt
  }
}
invoice | null {
  id, invoiceNumber, status, issuedAt, issuedByEmployeeId,
  sellerName, sellerTaxNumber,
  customerName, customerPhone, customerEmail,
  subtotal, discountTotal, shippingTotal, taxTotal, grandTotal,
  taxRateSnapshot, notes, voidedAt, voidReason,
  pdfUrl, pdfGeneratedAt, createdAt, updatedAt,
  lines[] {
    id, descriptionAr, descriptionEn, sku,
    quantity, unitPrice, discountAmount, taxRate, taxAmount, lineTotal
  }
}
statusHistory[] {
  id, fromStatus, toStatus, changedByEmployeeId, notes, createdAt
}
allowedNextStatuses[]
```

Important: `allowedNextStatuses` is the domain transition map, not the set of
statuses accepted by `POST /api/orders/:id/status`.

`incentiveSnapshot` is filtered before leaving the server: it exposes only the
pricing outcome (type, value, reason, `calculatedAt`) and never coupon/promotion
IDs, eligibility selectors, thresholds, date windows, or the internal
`combination` flags. `pricingConfigVersion` and `pricingSnapshotAt` are separate
order fields. Every shipment includes its ordered `statusHistory`.

- In `PREPARING`, the map contains `SHIPPED` and `CANCELED`.
- Manual order action intentionally rejects `SHIPPED` with 409
  `ORDER_SHIPPED_REQUIRES_SHIPMENT`.
- Day 14 must route shipment creation/advancement through the shipment action,
  not a manual `SHIPPED` order-status button.

Manual order action statuses are: `CONFIRMED`, `PREPARING`, `DELIVERED`,
`FAILED_DELIVERY`, and `CANCELED`. `SHIPPED` is shipment-driven.

### `GET /api/admin-views/orders`

Admin order queue, OWNER/ADMIN/STAFF. Query parameters:

- `status` — optional `EOrderStatus`.
- `paymentStatus` — optional `EPaymentStatus`.
- `createdFrom` / `createdTo` — optional ISO datetimes, inclusive bounds on
  `placedAt`; `createdFrom` must not be after `createdTo`.
- `q` — optional case-insensitive search on order number, customer first/last
  name and phone.
- `page` (default 1) and `limit` (default 20, maximum 100).

Sorted by `placedAt desc, id desc`. Each `data` row:

```text
id, orderNumber, status, paymentStatus, placedAt, grandTotal,
customer { firstName, lastName, phone, isGuest },
paymentMethod | null, itemsCount, activeShipmentStatus | null
```

`paymentMethod` is the first payment row's method. `activeShipmentStatus` is the
latest shipment in an active status, or `null`. The list never returns
`trackingToken`, `internalNotes`, `clientIp`, `clientUserAgent`, `fbp`, `fbc`,
or `eventSourceUrl`; one page costs two queries (rows + count) with no N+1.

## 6. Admin Product Picker

### `GET /api/admin-views/products`

Query parameters:

- `q` — max 200 characters.
- `status` — `DRAFT`, `ACTIVE`, `INACTIVE`, `ARCHIVED`.
- `productType` — `FINISHED`, `PREDEFINED_BUNDLE`.
- `primarySubcategoryId`.
- `isFeatured` — string `"true"` or `"false"`.
- `page` default `1`; `limit` default `20`, maximum `100`.
- `sortBy` defaults `createdAt`; supported product sort fields.
- `sortOrder` default `desc`.

Response is paginated. Each item:

```text
id, nameAr, nameEn, slug, productType, status, brand, isFeatured,
primaryImage | null { id, url, altAr, altEn },
minPackagePrice as string | null,
packageCount,
subcategory { id, nameAr, nameEn }
```

## 7. Manual Order Status

### `POST /api/orders/:id/status`

Body is strict; unknown fields are rejected:

```json
{
  "status": "CANCELED",
  "reason": "Customer requested cancellation",
  "note": "Optional internal note"
}
```

- `reason` is required when `status` is `CANCELED`; max 1000 characters.
- `note` is optional; max 2000 characters.
- `status` must be one of `RECEIVED`, `CONFIRMED`, `PREPARING`, `SHIPPED`,
  `DELIVERED`, `CANCELED`, `FAILED_DELIVERY`, but `SHIPPED` is rejected by the
  service as described above.

Response `data` is the raw order shape from section 4 only. The controller does
not expose `fromStatus`, `toStatus`, `changed`, or `allowedNextStatuses`.

After success, refetch the admin order view for the aggregate (order status,
`allowedNextStatuses`, customer, items, payments, shipments, invoice, history).

Errors:

- 400 `VALIDATION_ERROR` — invalid body, missing reason for CANCELED.
- 400 `ORDER_CANCEL_REASON_REQUIRED` — service-level cancellation guard.
- 404 `ORDER_NOT_FOUND`.
- 409 `ORDER_INVALID_STATUS_TRANSITION`.
- 409 `ORDER_STATUS_UNCHANGED`.
- 409 `ORDER_HAS_ACTIVE_SHIPMENT` — cancellation rejected while a shipment is
  PENDING/PREPARING/PICKED_UP/IN_TRANSIT/OUT_FOR_DELIVERY (checked in the same
  transaction after the order row lock).
- 409 `ORDER_SHIPPED_REQUIRES_SHIPMENT` — manual `SHIPPED` rejected.

Order transition map:

```text
RECEIVED        -> CONFIRMED, CANCELED
CONFIRMED       -> PREPARING, CANCELED
PREPARING       -> SHIPPED, CANCELED
SHIPPED         -> DELIVERED, FAILED_DELIVERY
DELIVERED       -> final
CANCELED        -> final
FAILED_DELIVERY -> SHIPPED, DELIVERED, CANCELED
```

The `PREPARING -> SHIPPED` edge is for the shipment flow. The manual action
forbids it.

## 8. Payment Review

### `POST /api/payments/:id/confirm`

No payload. Body may be absent or an empty object. Objects with unknown fields,
such as `{ "status": "CONFIRMED" }`, are rejected because the schema is strict.

Response `data`:

```json
{
  "payment": {
    "id": "cuid",
    "orderId": "cuid",
    "method": "ONLINE_TRANSFER",
    "status": "CONFIRMED",
    "amount": "350.00",
    "confirmedAt": "2026-12-09T10:05:00.000Z",
    "confirmedByEmployeeId": "cuid",
    "rejectionReason": null,
    "updatedAt": "2026-12-09T10:05:00.000Z"
  },
  "orderPaymentStatus": "CONFIRMED"
}
```

This response is intentionally narrower than the full payment row. It omits
`proofImageUrl`, `proofUploadedAt`, `transactionReference`, `notes`, and
`createdAt`; refetch the admin order view for the full display record.

Audit action: `PAYMENT_CONFIRMED`.

### `POST /api/payments/:id/reject`

Body is strict:

```json
{ "reason": "Proof does not match the order total" }
```

`reason` is required, trimmed, max 1000 characters.

Response has the same shape with `payment.status = "REJECTED"` and
`orderPaymentStatus` projected from the payment records.

Errors for both review endpoints:

- 400 `VALIDATION_ERROR`, `PAYMENT_REJECTION_REASON_REQUIRED`.
- 404 `PAYMENT_NOT_FOUND`.
- 409 `PAYMENT_INVALID_METHOD`.
- 409 `PAYMENT_ALREADY_CONFIRMED`.
- 409 `PAYMENT_NOT_REVIEWABLE`.
- 409 `PAYMENT_REVIEW_CONFLICT`.
- 409 `ORDER_CANCELED` — confirm only; canceled orders cannot be confirmed.
- 403 `FORBIDDEN` for STAFF.

The response is not the admin aggregate. Refetch `/api/admin-views/orders/:id`
after review if the screen needs the updated order/payment list.

## 9. Shipments

### `POST /api/shipments`

Body is strict:

```json
{
  "orderId": "cuid",
  "carrierId": "cuid",
  "trackingNumber": "optional-string",
  "expectedCost": "50.00",
  "codAmount": "350.00",
  "etaMinDays": 2,
  "etaMaxDays": 5,
  "notes": "optional"
}
```

Rules:

- `orderId` and `carrierId` are required.
- `trackingNumber` optional, max 200 characters.
- `expectedCost` required, non-negative decimal string or number.
- `codAmount` optional nullable, non-negative decimal string or number.
- `etaMinDays`/`etaMaxDays` optional nullable non-negative integers.
- `etaMinDays <= etaMaxDays`.
- `notes` optional, max 2000 characters.
- Order must be `PREPARING`.
- Only one active shipment is allowed per order. Active statuses are `PENDING`,
  `PREPARING`, `PICKED_UP`, `IN_TRANSIT`, `OUT_FOR_DELIVERY`.

Response `data` is the shipment object in the action shipment shape:

```text
id, orderId, shipmentNumber, carrierId, trackingNumber, status,
expectedCost, actualCost, codAmount, codCollected,
codSettledAt, codSettlementReference,
shippedAt, deliveredAt, etaMinDays, etaMaxDays, notes,
createdAt, updatedAt
```

Errors:

- 400 `VALIDATION_ERROR`.
- 404 `ORDER_NOT_FOUND`, `SHIPPING_CARRIER_NOT_FOUND`.
- 409 `ORDER_NOT_PREPARING`.
- 409 `SHIPMENT_ACTIVE_EXISTS`.
- 403 `FORBIDDEN` for STAFF.

Shipment number is generated server-side. Do not send it.

### `POST /api/shipments/:id/status`

Body is strict:

```json
{
  "status": "PICKED_UP",
  "reason": "optional shipping exception",
  "note": "optional internal note"
}
```

`status` is required. `reason` is optional, max 1000 characters. `note` is
optional, max 2000 characters. No field is conditionally required by this schema.

Response `data` is the shipment object only; it does not include the resulting
order status. After a shipment action, refetch the admin order view to refresh the
order status and shipment list.

Errors:

- 400 `VALIDATION_ERROR`.
- 404 `SHIPMENT_NOT_FOUND`.
- 409 `SHIPMENT_STATUS_UNCHANGED`.
- 409 `SHIPMENT_INVALID_STATUS_TRANSITION`.
- 409 `SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED`.
- Order-sync errors propagate from the order transition service, for example
  `ORDER_INVALID_STATUS_TRANSITION`; the shipment transaction rolls back.
- 403 `FORBIDDEN` for STAFF.

Shipment transition map:

```text
PENDING          -> PREPARING, CANCELED
PREPARING        -> PENDING, PICKED_UP, CANCELED
PICKED_UP        -> IN_TRANSIT
IN_TRANSIT       -> OUT_FOR_DELIVERY
OUT_FOR_DELIVERY -> DELIVERED, FAILED
DELIVERED        -> final
FAILED           -> final
CANCELED         -> final
```

Order synchronization:

- `PICKED_UP` moves order `PREPARING -> SHIPPED`.
- `DELIVERED` moves order `SHIPPED -> DELIVERED`.
- `FAILED` moves order `SHIPPED -> FAILED_DELIVERY`.
- Other shipment transitions do not change the order status.
- A shipment cannot be canceled after `PICKED_UP` (O-1).

Failed re-shipment: a `FAILED_DELIVERY` order must return to `PREPARING` before a
replacement shipment can be created, but the current manual order transition map
does not include `FAILED_DELIVERY -> PREPARING`. Treat re-shipment as an owner
decision until a rule is approved.

### `POST /api/shipments/:id/cod-settlement`

Body is strict:

```json
{ "reference": "COD-BATCH-2026-12-09-001" }
```

`reference` is required, trimmed, max 200 characters.

Eligibility:

- Shipment exists.
- Shipment status is `DELIVERED`.
- Shipment `codAmount` is non-null.
- Shipment is not already settlement-marked.
- Order payment status is `PENDING` or `PROOF_UPLOADED`, not already confirmed.

On success, the shipment gets `codCollected`, `codSettledAt`, and
`codSettlementReference`; the COD payment is confirmed and order payment status
becomes `CONFIRMED`. Audit actions: `SHIPMENT_COD_SETTLED` and `COD_SETTLED`.

Response `data` is the shipment object only.

Errors:

- 400 `VALIDATION_ERROR`, `COD_REFERENCE_REQUIRED`.
- 404 `SHIPMENT_NOT_FOUND`.
- 409 `SHIPMENT_NOT_DELIVERED`.
- 409 `COD_ALREADY_SETTLED`.
- 409 `SHIPMENT_COD_AMOUNT_MISSING`.
- 409 `ORDER_PAYMENT_NOT_COD`.
- 409 `COD_PAYMENT_ALREADY_CONFIRMED`.
- 409 `COD_PAYMENT_NOT_PENDING`.
- 403 `FORBIDDEN` for STAFF.

## 10. Invoices

### `POST /api/invoices`

Body is strict:

```json
{ "orderId": "cuid" }
```

Eligible order statuses: `CONFIRMED`, `PREPARING`, `SHIPPED`, `DELIVERED`.
The order's `paymentStatus` must already be `CONFIRMED`. Only one `ISSUED`
invoice is allowed per order.

Response `data` is the invoice object with the invoice header:

```text
id, invoiceNumber, orderId, status, issuedAt, issuedByEmployeeId,
sellerName, sellerTaxNumber,
customerName, customerPhone, customerEmail, addressSnapshot,
subtotal, discountTotal, shippingTotal, taxTotal, grandTotal,
taxRateSnapshot, notes,
voidedAt, voidReason, pdfUrl, pdfGeneratedAt, createdAt, updatedAt
```

The action response does not include `lines`. Refetch the admin order view to get
the invoice with `lines`.

Errors:

- 400 `VALIDATION_ERROR`.
- 400 `INVOICE_CUSTOMER_NAME_MISSING`.
- 400 `INVOICE_CUSTOMER_PHONE_MISSING`.
- 404 `ORDER_NOT_FOUND`.
- 409 `ORDER_NOT_INVOICEABLE`.
- 409 `INVOICE_PAYMENT_NOT_CONFIRMED`.
- 409 `INVOICE_ALREADY_ISSUED`.
- 403 `FORBIDDEN` for STAFF.

Invoice number and issue timestamp are server-generated. Tax values are copied
from order snapshots. No PDF is generated by this backend.

### `POST /api/invoices/:id/void`

Body is strict:

```json
{ "reason": "Issued to the wrong customer" }
```

`reason` is required, trimmed, max 1000 characters.

Response `data` is the invoice object with `status = "VOID"`, `voidedAt`, and
`voidReason`.

Errors:

- 400 `VALIDATION_ERROR`, `INVOICE_VOID_REASON_REQUIRED`.
- 404 `INVOICE_NOT_FOUND`.
- 409 `INVOICE_ALREADY_VOID`.
- 403 `FORBIDDEN` for STAFF.

Voiding the invoice frees the order to issue a replacement invoice later.

## 11. Supporting CRUD Reads

These are available but are not the preferred Day 14 detail contract.

- `GET /api/payments` — OWNER/ADMIN only. Filters: `status`, `method`, `orderId`,
  `q`, pagination, `sortBy`, `sortOrder`.
- `GET /api/shipments` — any authenticated employee. Filters: `status`,
  `orderId`, `q`, pagination, `sortBy`, `sortOrder`.
- `GET /api/invoices` — any authenticated employee. Filters: `status`,
  `orderId`, `q`, pagination, `sortBy`, `sortOrder`.
- `GET /api/shipping-carriers` — any authenticated employee. For the carrier
  picker, request `isActive=true`; response is paginated and includes carrier
  `id`, `name`, `code`, `contactPerson`, `phone`, `email`, `isActive`,
  `supportsApi`, `notes`, `createdAt`, `updatedAt`.
- `GET /api/employees` and `GET /api/audit-logs` — any authenticated employee
  under the current router policy; staff access policy remains an open business
  question (O-3).

The generic `GET /api/orders` and `GET /api/orders/:id` return raw order fields
including internal metadata. Admin detail screens must use `/api/admin-views`.

## 12. Day 14 UI Rules

- Payment confirm/reject buttons: OWNER/ADMIN only.
- Shipment and COD actions: OWNER/ADMIN only.
- Invoice issue/void: OWNER/ADMIN only.
- Order status actions: OWNER/ADMIN only.
- STAFF can view order detail and products, but admin order detail hides payments
  from STAFF.
- Disable or hide manual `SHIPPED`; use shipment `PICKED_UP`.
- Do not auto-cancel an order that has an active shipment. Current backend does
  not guard this path (G8 review finding). Require owner policy before adding
  such a button.
- After each action, refetch `/api/admin-views/orders/:id`; action responses are
  intentionally narrow.
- Show COD settlement only for delivered shipments with a non-null COD amount.
- Show invoice issue only for confirmed/preparing/shipped/delivered orders with
  confirmed payments and no issued invoice.
- Show invoice void only for `ISSUED` invoices.
- Keep `trackingToken`, internal notes, client metadata, and attribution fields
  out of the admin UI.

## 13. G8 Review Risks

These are documented, not fixed in G8.

1. Medium — order cancellation is not blocked while an active shipment exists.
   Cancel `PREPARING` orders with an active shipment only after an owner rule is
   approved. Otherwise the shipment can later fail its order-sync transition.
2. Medium — open O-3: generic authenticated reads are broader than admin views.
   STAFF can call generic list/detail endpoints on several resources. Day 14
   should use `/api/admin-views` for order screens and not expose raw endpoints.
3. Low — open O-7: generated `POST /api/payments` and `PATCH /api/payments/:id`
   still accept a wider set of fields than the review actions. Day 14 must use
   only the confirm/reject actions.
4. Low — failed-delivery re-shipment has no approved order transition back to
   `PREPARING`; replacement shipment is not a Day 14 default flow.
5. Low — the frontend closed proxy allowlist has not been extended for any Day 13
   endpoint. This is required Day 14 work, not a backend bug.

## 14. Verification Evidence

G8 verification on 2026-12-09:

- `npx prisma validate` — passed.
- `npx tsc --noEmit` — passed.
- `npm run build` — passed.
- `npx tsx scripts/verify-swagger.ts` — 130 paths, 232 operations, exact match.
- `npm run modules:generate` twice — idempotent; tracked diff hash unchanged.
- `git diff --check` — clean; only expected LF-to-CRLF warnings.
- Vitest on a dedicated fresh G8 test database with
  `prisma/mvp/manual_constraints.sql` applied — 31 files, 222 tests passed,
  twice.

The retained G7 database is not suitable for the full suite because it lacks the
manual constraint migration and has `TAX_RATE=0.14`; that produces environmental
test failures, not source regressions.

No commits, pushes, migrations, dependency changes, environment changes, or
source fixes were made during G8.

## 15. Day 13A / G9 Handoff Addendum (2026-12-11)

- G8's final cart-backed browser verification is recorded in
  `frontend/docs/G8_BROWSER_EVIDENCE.md`. It verified EN desktop and AR mobile
  quote recalculation/payment switching and one test checkout submission against
  the dedicated test backend/database. Browser proof upload and success-redirect
  visual acceptance were not verified.
- G8 did not change this backend API contract. G8 Owner Acceptance is limited
  to its documented scope and does not mean Production Ready.
- Before Day 14 UI wiring, extend the closed frontend admin proxy with explicit
  allowlisted routes, request/response Zod schemas, and `dashboardApi` methods.
  Keep employee credentials server-side; use `/api/admin-views/orders/:id` for
  detail, never raw generic order detail. Apply OWNER/ADMIN write controls and
  STAFF read-only behavior as specified above.
- Day 14 must follow the action-specific status, payment, shipment, COD, and
  invoice endpoints in this contract. Do not use generated CRUD writes for
  lifecycle actions. Resolve documented owner-policy risks before exposing
  cancellation with active shipments or failed-delivery re-shipment.
- Carrier API integration, dynamic delivery ETA, shipment retry capability,
  loyalty shipping rewards, SEO sitemap, and Meta Pixel/CAPI remain outside
  Day 13A/G8. Payment gateway integration and real-money processing are also
  outside the verified contract; no such integration was tested or is claimed.
- G9 review details, current diff inventory, and evidence classification are in
  `frontend/docs/DAY13A_G9_FINAL_REVIEW.md`.

## 16. Shipping Management Planning Addendum (2026-12-11)

- This addendum does **not** change the current API contract. It records the
  planning-only decision inputs for a governorate-level Online/COD shipping
  feature; no schema, migration, endpoint, or DB change was made.
- Current backend has a single `ShippingTariff.baseCost` scoped to a carrier,
  with governorate/city as free text; there is no `Governorate` entity and no
  payment-method-aware base price. `resolveShippingTariff` picks the cheapest
  active exact-match tariff. `Order` has no `paymentMethod` column and
  `incentiveSnapshot` stores no tariff identity.
- Recommended design (Option A, owner decision `Q-SZ-1`): add `Governorate` and
  `GovernorateShippingRate` (`onlineCost`, `codCost`, ETA, `isActive`, unique per
  governorate) as the single customer-facing pricing source; migrate
  `ShippingTariff` to legacy; keep `ShippingCarrier` for shipment fulfillment.
- Pricing order to preserve: choose base by payment method → free shipping wins →
  online shipping discount applies to the Online base only and only when free
  shipping did not apply → coupon/online-product ordering unchanged.
- Snapshot: add `incentiveSnapshot.shippingRate` (governorateId, name,
  paymentMethod, onlineCost, codCost, appliedBaseCost, ETA, rateUpdatedAt);
  `Order.originalShippingTotal` remains the applied base. Legacy orders carry
  `shippingRate = null`.
- Rejection errors: `SHIPPING_GOVERNORATE_DISABLED` / `SHIPPING_AREA_NOT_CONFIGURED`
  when the governorate is inactive, has no active rate, or the method price is
  missing/zero.
- Gates and UI spec: `backend/docs/SHIPPING_MANAGEMENT_GATES.md`. Remediation
  ordering: `frontend/docs/REMEDIATION_ROADMAP.md`. Full evidence:
  `frontend/docs/DAY14_PRE_REMEDIATION_AUDIT.md`.
- Schema/migration/data-backfill require a separate, independently approved gate.
  No Production Readiness is claimed.

## 17. GB Backend Prerequisites Addendum (2026-12-11)

`GB` added the Day 14 backend prerequisites without any schema, migration,
dependency, or environment change.

- **`D14-GB-01` / `BE-D14-1`:** `GET /api/admin-views/orders/:id` now returns the
  7 Day 13A Decimal split fields, `pricingConfigVersion`, `pricingSnapshotAt`,
  and a filtered `incentiveSnapshot` (no IDs/selectors/thresholds/date windows/
  combination flags; see §5).
- **`D14-GB-02` / `BE-D14-2`:** new `GET /api/admin-views/orders` list endpoint
  with status/payment-status/date-range filters, text search, pagination
  (≤100), lean customer/payment/shipment aggregates, no N+1, and no internal
  field leaks (see §5).
- **`D14-GB-03` / `Q-D14-2`:** cancelling an order with an active shipment now
  returns 409 `ORDER_HAS_ACTIVE_SHIPMENT`; the guard runs inside the same
  transaction after the existing `SELECT … FOR UPDATE` (see §7).
- **`D14-GB-04`:** each shipment in the admin order detail now includes its
  ordered `statusHistory`, enabling the UI timeline without a second request.
- **`D14-GB-05`:** this addendum plus `docs/BACKEND_PROGRESS.md` and
  `CHANGELOG.md`.

Verification (SOURCE/AUTOMATED on the project database; dedicated test DB not
yet available for G6 Q-D14-10):

- `npx prisma validate` — valid.
- `npx tsc --noEmit` — passed.
- `npm run modules:generate` — 41 modules, no generated diff.
- `npx tsx scripts/verify-swagger.ts` — 134 paths / 237 operations, exact match.
- `npx vitest run` — 43 files, 341 tests passed.
- Targeted integration (`admin-views`, `order-status`) — 11 tests passed.

Swagger documents the new list path and `AdminOrderListItem`, the added order
fields and filtered snapshot, shipment `statusHistory`, and the cancellation
error in the `/orders/{id}/status` description. Status: `GB` implemented,
awaiting owner review. This is not Owner Acceptance or Production Readiness.
