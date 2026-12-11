# Commerce Promotions and Shipping Requirements

**Status:** `PLANNED — BUSINESS PRIORITY — NOT IMPLEMENTED`

**Recommended future scheduling:** `Day 13A — Shipping, Checkout & Store Settings`

**Revision note (2026-12-09):** Customer Loyalty Shipping Rewards was considered for Day 13A but is deferred to a future independent phase. It is not part of Day 13A scope. Planning only; no implementation, schema, API, or migration is authorized by this revision.

**Document role:** Dedicated business-requirements reference for future implementation of Shipping, Checkout, Coupons, Promotions, and Store Settings.

**Authority and boundaries:** This document records Owner requirements and open decisions. It does not authorize implementation, API changes, schema changes, migrations, data changes, or a new Gate. It does not claim that any planned capability already exists. The current Day 12 GB inspection is not blocked by this document.

---

## 1. Purpose and Scope

This document defines the intended future business behavior for:

1. Online payment incentives.
2. Shipping discounts based on payment method.
3. Free-shipping thresholds.
4. Product-specific free shipping.
5. Coupon compatibility and promotion stacking.
6. Customer-facing checkout communication.
7. Merchant configuration and administrative controls.

The requirements are business-level and intentionally leave policy choices unresolved where the Owner has not yet decided. Future implementation must inspect the actual source code and API contracts before making assumptions.

### In scope for future planning

- Payment-method-dependent discounts and shipping prices.
- Order-value free-shipping thresholds.
- Product-level free-shipping eligibility.
- Future time-limited shipping promotions.
- Coupon and promotion stacking rules.
- Checkout totals and customer-facing explanations.
- Merchant configuration and activation controls.

### Out of scope for this document

- Implementation design or code changes.
- Database schema or migration decisions.
- Exact API request/response contracts.
- UI visual design beyond required customer information.
- Tax-policy changes beyond correct integration with existing tax calculation.
- Customer Loyalty Shipping Rewards, loyalty milestones, permanent free-shipping tiers, and loyalty progress or reward-history UI. Deferred to a future independent phase; not part of Day 13A.
- Full refunds, referrals, cashback, or wallet features. Refund/reversal behavior for loyalty is also deferred with that phase.
- Any claim that the current system already enforces these rules.

---

## 2. Baseline Observations — Documented, Not Runtime Proof

The following observations reflect the current repository documentation and source inspection at the time this document was created. They are baseline notes only. Future implementation must verify actual runtime behavior, deployed configuration, and current API contracts.

| Area | Documented baseline | Gap or caution |
|---|---|---|
| Payment methods | Checkout accepts `COD` and `ONLINE_TRANSFER`. | Online-payment product and shipping incentives are confirmed P0 requirements, but no implementation is documented. |
| Coupon validation | A store coupon-validation endpoint exists (`POST /api/store/coupons/validate`), and checkout is documented as using the shared coupon rule. | Stacking with automatic payment incentives is not defined. |
| Shipping areas | Store shipping-area listing exists. | Availability of an area is not the same as a promotion rule. |
| Shipping quote | Store shipping-quote endpoint exists. | Payment-method-dependent shipping discounts are not confirmed. |
| Free-shipping setting | `FREE_SHIPPING_THRESHOLD` is documented as display-only and is not currently enforced by checkout. | The customer must not be promised free shipping until backend checkout enforces it. |
| Product-specific free shipping | No confirmed implementation. | Whether it waives the whole shipment or only the product contribution is an open Owner decision. |
| Automatic online-payment discount | No confirmed implementation. | Owner confirmed both product and shipping discounts, independently and together; eligibility, values, and coupon interaction remain open. |
| Merchant controls | Some settings infrastructure exists, but the controls listed in this document are not confirmed to exist. | Do not assume dashboard support exists. |

**Required verification before implementation**

- Confirm the current payment-method enum and checkout behavior.
- Confirm coupon endpoints, validation rules, and checkout integration.
- Confirm shipping-area and shipping-quote endpoints and their contracts.
- Confirm whether `FREE_SHIPPING_THRESHOLD` is read anywhere by checkout or totals calculation.
- Confirm whether any payment-method incentive or product-specific shipping rule exists.
- Confirm current store-settings key handling and validation.
- Record any behavior that differs from this baseline before implementing.

---

## 3. Online Payment Incentives

### 3.1 Business objective

The store should encourage customers to choose online payment (`ONLINE_TRANSFER`) instead of Cash on Delivery (`COD`).

### 3.2 Configurable incentive options

The merchant must be able to configure two independent incentives:

1. **Product discount on eligible products**
   - Configurable discount type and value.
   - The eligible products subtotal must be explicitly defined.
   - The discount must not be applied to tax, shipping, or excluded products unless a future Owner decision explicitly allows it.
2. **Shipping discount for online payments**
   - Configurable reduction type and value.
   - The merchant may set a reduced price or a reduction amount.
   - Both incentives may be enabled together, independently, or not at all.

`COD` always uses the normal rules with no online-payment incentive. The system must not invent default percentages or fixed amounts; the Owner configures the actual values.

### 3.3 Merchant configuration requirements

For each incentive type, the merchant must be able to configure:

- Independent enable/disable controls.
- Incentive type and value.
- Effective scope and explicit eligibility rules, where applicable.
- Optional start/end dates or an open-ended offer.
- OWNER/ADMIN management through the dashboard.
- AuditLog for every configuration change.

The system must not invent a default discount or shipping price.

### 3.4 Backend enforcement and checkout behavior

- The authoritative backend calculation engine calculates the incentives.
- The incentives reduce the actual payable amount, not only a display label.
- The unified quote response includes both incentives and the effective shipping cost.
- Checkout recalculates when the payment method changes and again during final checkout.
- The backend must never trust discount amounts supplied by the frontend.
- The order stores the applied rules or sufficient snapshot data to explain historical totals.
- Stale quotes and payment-method switching that would retain an invalid discount must be rejected or recalculated.
- When switching from `ONLINE_TRANSFER` to `COD`, online-payment incentives disappear and the payable amount is recalculated.

### 3.5 Checkout display requirements

The customer must clearly see:

- Original products subtotal.
- Online-payment product discount.
- Original shipping cost.
- Online-payment shipping discount.
- Effective shipping cost.
- Coupon discount.
- Tax.
- Final payable amount.
- Total savings.
- A clear explanation that the additional savings are available because the customer selected online payment.

### 3.6 Acceptance criteria

- Switching payment method updates the displayed shipping fee, product discount, shipping discount, total savings, and final payable amount.
- The backend result is authoritative even if the frontend preview is stale.
- `COD` applies no online-payment incentive.
- `ONLINE_TRANSFER` applies the product discount, the shipping discount, or both when configured.
- Disabling either incentive individually or both together removes the corresponding benefit.
- Final checkout recalculates the actual payable amount.
- The historical order snapshot records the applied discounts.
- The customer can see why the amount changed.
- Invalid or incomplete merchant configuration fails safely and does not silently create a discount.

---

## 4. Free Shipping

The following free-shipping rules are independent requirements. Their interaction must be explicit and must not rely on hidden precedence.

### 4.1 Order-threshold free shipping

- The merchant configures a minimum eligible order value.
- When the eligible order value reaches the configured threshold, shipping becomes free.
- The definition of “eligible order value” is an open Owner decision, including whether it is calculated before or after product discounts and whether excluded products count.
- The threshold must not be enforced only in the frontend.
- Customer-facing messages must match the actual backend calculation.

### 4.2 Product-specific free shipping

The merchant can mark individual products as eligible for free shipping.

The implementation must explicitly define whether:

1. The eligible product makes the **entire shipment free**.
2. Or only the **shipping contribution of that product** is waived.

This behavior must be recorded as an Owner Decision before implementation. It must not be silently assumed.

Additional required clarifications:

- What happens when the cart contains eligible and non-eligible products.
- Whether a minimum quantity or minimum value is required for the eligible product.
- Whether product-specific eligibility combines with order-threshold free shipping.
- Whether the rule applies before or after coupon discounts.
- Whether the rule applies to the whole order or only to specific shipping areas.

### 4.3 Future promotional free shipping

The requirements must remain extensible for:

- Time-limited free-shipping campaigns.
- Campaign start/end dates.
- Campaign activation/deactivation.
- Campaign-specific eligibility rules.
- Future audience or product-scope restrictions.

Future promotional free shipping must not require rewriting the checkout totals model or bypassing backend validation.

### 4.4 Acceptance criteria

- The backend determines free-shipping eligibility.
- The checkout explains which rule made shipping free.
- The original shipping fee and final shipping fee are visible when they differ.
- Inactive, expired, or invalid promotions do not apply.
- The system never promises free shipping based only on display settings.

---

## 5. Coupons and Promotion Stacking

### 5.1 Reuse of the existing coupon system

Future implementation must inspect and reuse the existing coupon system where appropriate.

Required inspection points:

- Coupon validation endpoint and its eligibility rules.
- Coupon application during checkout.
- Whether coupon discounts are calculated on the same subtotal basis as payment incentives.
- Whether coupons are already limited by product, category, package, customer, or order value.
- Whether coupon redemption is recorded and whether recalculation can create duplicate redemption.

### 5.2 Compatibility rules to define

The system must explicitly define compatibility between:

- Coupon discounts.
- Automatic online-payment discounts.
- Reduced online-payment shipping.
- Order-threshold free shipping.
- Product-specific free shipping.

### 5.3 Anti-stacking requirements

- Do not allow unintended stacking.
- All stacking rules must be explicit.
- Merchant-configurable stacking must be validated by the backend.
- The checkout must display only the final applied rules, not hypothetical discounts that cannot be combined.
- If a combination is invalid, the backend must reject it or normalize it according to an explicit rule.
- The order must retain enough information to explain the final discount and shipping amounts.

### 5.4 Stacking rules must remain business decisions

This document does not decide:

- Whether online-payment discounts can stack with coupons.
- Whether reduced online-payment shipping can stack with free-shipping thresholds.
- Whether multiple automatic promotions can apply at once.
- The calculation order between discounts, shipping, and tax.

These are Owner Decisions recorded in Section 8.

---

## 6. Checkout User Experience

### 6.1 Information shown when payment method changes

When a customer selects a payment method, checkout should immediately display the applicable changes:

- Original shipping fee.
- Discounted shipping fee, if applicable.
- Product discount, if applicable.
- Free-shipping eligibility and explanation.
- Total savings.
- Final payable amount.

### 6.2 Recalculation behavior

- Changing payment method triggers a new backend calculation.
- Changing address or shipping area triggers a new backend calculation.
- Applying or removing a coupon triggers a new backend calculation.
- The frontend must not finalize an order using stale totals.
- If the backend rejects a combination, the customer must receive a clear, translated error.
- The final order confirmation must use backend-calculated totals.

### 6.3 Communication requirements

- Show why a discount or free-shipping benefit applies.
- Do not display a benefit that the backend does not enforce.
- Distinguish product discounts from shipping discounts.
- Show the final payable amount clearly.
- Show savings in a way that remains understandable when multiple rules apply.

### 6.4 Language and direction

- Support Arabic and English.
- Support RTL and LTR layouts.
- Currency and decimal formatting must remain consistent with the existing store contract.
- Error messages and promotion explanations must be translated, not hard-coded in one language.

### 6.5 Acceptance criteria

- The customer sees the same final amounts that the backend will charge.
- Switching payment method updates the display without requiring a page reload.
- Expired or inactive promotions disappear from the preview.
- The customer can understand which rule produced each saving.
- No customer-facing promise is based solely on a display-only setting.

---

## 7. Merchant Dashboard Controls

Future dashboard work should document and implement controls for:

- Online-payment discount type and value.
- Online-payment shipping price or reduction.
- Free-shipping order threshold.
- Product-specific free-shipping eligibility.
- Promotion activation/deactivation.
- Promotion start/end dates (future capability).
- Coupon stacking rules.

### 7.1 Control requirements

- Do not assume all controls already exist.
- Each control must have backend validation.
- Invalid values must be rejected, not silently coerced.
- Changes must be auditable where they affect money or customer-facing promises.
- Active promotions must be distinguishable from drafts or disabled promotions.
- The dashboard must clearly show whether a control is enforced by checkout or display-only.
- The dashboard must not allow an operator to publish a benefit that checkout cannot calculate.

### 7.2 Current-status caution

The existence of a store setting or dashboard field must not be treated as proof that checkout consumes it. Future implementation must verify the actual source path from dashboard configuration to checkout calculation.

---

## 8. Owner Decisions Register

The register records confirmed Owner decisions and remaining open decisions. A decision marked OPEN must not be inferred from this document.

| ID | Decision | Status | Notes |
|---|---|---|---|
| OD-CPS-01 | Should product-specific free shipping cover the entire shipment or only the eligible product? | OPEN — OWNER DECISION REQUIRED | Must be decided before implementation; do not assume either behavior. |
| OD-CPS-02 | Can the online-payment discount and reduced online-payment shipping be active together? | DECIDED — OWNER CONFIRMED 2026-12-09 | Both are supported independently and may be enabled together. Each has separate configuration. |
| OD-CPS-03 | Can coupon discounts stack with automatic online-payment discounts? | OPEN — OWNER DECISION REQUIRED | Must define order of application and interaction with minimum/maximum limits. |
| OD-CPS-04 | Is the free-shipping threshold calculated before or after product discounts? | OPEN — OWNER DECISION REQUIRED | Must define whether excluded products, tax, and shipping count toward the threshold. |
| OD-CPS-05 | Which products are excluded from promotions? | OPEN — OWNER DECISION REQUIRED | May be global, product-specific, category-specific, or campaign-specific. |
| OD-CPS-06 | Should promotions have minimum order values or maximum discount caps? | OPEN — OWNER DECISION REQUIRED | Applies to online-payment discounts, coupons, and future campaigns. |
| OD-CPS-07 | How should shipping be calculated for mixed carts containing eligible and non-eligible products? | OPEN — OWNER DECISION REQUIRED | Must define whole-shipment versus proportional/product-contribution behavior. |
| OD-CPS-08 | Which discount types and values are supported for the online product and shipping incentives, and does the product discount apply to already-discounted items? | OPEN — OWNER DECISION REQUIRED | No default percentage or fixed amount may be invented; the Owner configures actual values. |
| OD-CPS-09 | What are the start/end date semantics for online incentives, including timezone, inclusive end, open-ended offers, and expiry between quote and final checkout? | OPEN — OWNER DECISION REQUIRED | Must define safe quote/checkout behavior when an offer expires. |

### Decision handling rule

- An unresolved decision must remain visibly open.
- The model or implementer must not invent a business answer.
- Implementation must stop or remain scoped away from the affected behavior until the Owner records a decision.
- Once decided, the decision must be recorded with its effective date and a concise rationale.

---

## 9. Priority and Scheduling

**Priority marker:** `PLANNED — BUSINESS PRIORITY — NOT IMPLEMENTED`

**Recommended scheduling:** `Day 13A — Shipping, Checkout & Store Settings`

**Deferred to a future independent phase:** Customer Loyalty Shipping Rewards, loyalty milestones, permanent free-shipping tiers, and loyalty progress or reward-history UI.

This document must be considered during future shipping and checkout planning.

It must **NOT** block the current Day 12 GB inspection.

Any implementation requires a separate Owner-approved Gate and must follow the project’s existing rules for backend validation, auditability, testing, and documentation.

---

## 10. Future Implementation Constraints

When implementation is eventually authorized:

- Verify actual source code and API contracts first.
- Keep backend calculations authoritative.
- Do not rely on frontend-only enforcement.
- Do not create customer-facing promises for unenforced settings.
- Do not invent default discounts, free-shipping rules, or business values.
- Do not silently define stacking precedence.
- Preserve historical order explainability.
- Use the existing coupon and shipping systems where appropriate.
- Add tests for payment-method switching, COD with no incentive, online product discount, online shipping discount, both enabled, each disabled, threshold boundaries, product eligibility, mixed carts, coupon combinations, expired promotions, invalid configuration, stale quotes, and historical order snapshots.
- Update the affected documentation and business-rule coverage in the same authorized Gate.
- Keep Arabic/English and RTL/LTR behavior in scope.

---

## 11. Change Control

| Version | Date | Status | Change |
|---|---|---|---|
| 1.0 | 2026-12-02 | `PLANNED — BUSINESS PRIORITY — NOT IMPLEMENTED` | Initial standalone business-requirements document created from Owner request. No implementation or runtime claim. |
| 1.1 | 2026-12-09 | `PLANNED — OWNER SCOPE CONFIRMED — NO IMPLEMENTATION` | Confirmed online product and shipping incentives are independent and may be enabled together; COD gets neither. Deferred loyalty to a future independent phase. No implementation or runtime claim. |

---

**REQUIREMENTS DOCUMENT REVISED — LOYALTY DEFERRED — DOCUMENTATION ONLY — NO IMPLEMENTATION — NO GIT OPERATIONS — AWAITING OWNER REVIEW.**
