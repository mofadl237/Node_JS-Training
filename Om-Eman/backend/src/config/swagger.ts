import { env } from "./env.js";
import type {
  IModuleFieldMetadata,
  IModuleMetadata,
} from "../modules/module-metadata.js";
import { moduleMetadata } from "../modules/module-metadata.js";
import { buildReportsPaths, buildStorePaths, storeSchemas } from "./swagger-store.js";
import {
  buildMerchantSettingsPaths,
  merchantSettingsSchemas,
} from "./swagger-merchant-settings.js";

type TOpenApiSchema = Record<string, unknown>;
type TOpenApiResponses = Record<string, unknown>;

// Models excluded from modules:generate (EXCLUDED_MODELS) have no live CRUD
// routes, so their generated metadata must not leak into the API spec.
const unmountedModules = new Set([
  "AuthAccount",
  "Session",
  "AuthVerificationToken",
  "ProductCategory",
]);
const exposedMetadata = moduleMetadata.filter((meta) => !unmountedModules.has(meta.modelName));
// Preserved action routers own these writes; the generic CRUD routes are not
// mounted by modules:generate.
const noCreateRoutes = new Set(["Shipment", "Invoice"]);
const noDeleteRoutes = new Set(["Invoice"]);

const tagDescriptions: Record<string, string> = {
  Auth: "Employee authentication and current-session endpoints.",
  Employees: "Employee accounts, roles, status, and audit trail.",
  Audit: "Append-only audit records.",
  Customers: "Customer accounts and saved addresses.",
  Carts: "Customer carts, cart items, and wishlists.",
  Catalog:
    "Categories, products, packages, aliases, images, bundles, and CSV import.",
  Search: "Arabic search synonyms and search analytics.",
  Orders: "Orders, order items, status history, and address snapshots.",
  Invoices: "Issued invoices and append-only invoice lines.",
  Payments: "Online-transfer and cash-on-delivery payments.",
  Shipping: "Carriers, tariffs, shipments, and shipment status history.",
  Promotions: "Promotions, targets, coupons, and redemptions.",
  Marketing: "Meta Pixel / Conversions API events.",
  Content: "Banners, static pages, and FAQs.",
  Notifications: "Customer and employee notifications.",
  Settings: "System settings and document sequences.",
  Reports: "Aggregate business reports over reporting SQL views (OWNER/ADMIN).",
  "Admin Views":
    "Dashboard aggregate reads for order details and rich product listings.",
  Store: "Storefront browsing, checkout, tracking, and cart (public).",
  "Store Auth": "Customer accounts, sessions, and password flows.",
  "Store Cart": "Guest/customer cart operations.",
  "Store Catalog": "Storefront products, categories, and search.",
  "Store Content": "Storefront banners, pages, and FAQs.",
  "Store Payments": "Payment proof and payment status for customers.",
  "Store Shipping": "Shipping areas and quotes for customers.",
  Uploads: "Signed direct Cloudinary uploads (dashboard + proof).",
};

function ref(name: string): TOpenApiSchema {
  return { $ref: `#/components/schemas/${name}` };
}

function parameterRef(name: string): TOpenApiSchema {
  return { $ref: `#/components/parameters/${name}` };
}

function responseRef(name: string): TOpenApiSchema {
  return { $ref: `#/components/responses/${name}` };
}

function jsonResponse(
  description: string,
  schema: TOpenApiSchema,
): TOpenApiSchema {
  return {
    description,
    content: {
      "application/json": { schema },
    },
  };
}

function successEnvelope(
  data: TOpenApiSchema,
  paginated: boolean,
): TOpenApiSchema {
  return {
    type: "object",
    required: ["success", "message"],
    properties: {
      success: { type: "boolean", example: true },
      message: { type: "string", example: "Operation completed successfully" },
      data: paginated
        ? { type: "array", items: data }
        : data,
      ...(paginated ? { meta: ref("PaginationMeta") } : {}),
    },
  };
}

function fieldSchema(field: IModuleFieldMetadata): TOpenApiSchema {
  if (field.kind === "enum") {
    return {
      type: "string",
      enum: field.enumValues ?? [],
      ...(field.isOptional ? { nullable: true } : {}),
    };
  }

  if (field.isPassword) {
    return {
      type: "string",
      format: "password",
      minLength: 8,
      maxLength: 128,
      ...(field.isOptional ? { nullable: true } : {}),
    };
  }

  const lowerName = field.name.toLowerCase();
  let schema: TOpenApiSchema;

  switch (field.type) {
    case "String":
      schema = { type: "string" };
      if (lowerName.includes("email")) schema.format = "email";
      else if (lowerName.endsWith("url")) schema.format = "uri";
      break;
    case "Boolean":
      schema = { type: "boolean" };
      break;
    case "Int":
      schema = { type: "integer", format: "int32" };
      break;
    case "Float":
      schema = { type: "number", format: "float" };
      break;
    case "Decimal":
      schema = {
        type: "string",
        pattern: "^-?\\d+(?:\\.\\d+)?$",
        example: "0.0000",
      };
      break;
    case "BigInt":
      schema = { type: "string", pattern: "^\\d+$" };
      break;
    case "DateTime":
      schema = { type: "string", format: "date-time" };
      break;
    case "Json":
      schema = { type: "object", additionalProperties: true };
      break;
    case "Bytes":
      schema = { type: "string", format: "byte" };
      break;
    default:
      schema = {};
  }

  if (field.isArray) {
    return {
      type: "array",
      items: schema,
      ...(field.isOptional ? { nullable: true } : {}),
    };
  }
  if (field.isOptional) schema.nullable = true;
  return schema;
}

function objectSchema(
  fields: IModuleFieldMetadata[],
  mode: "response" | "create" | "update",
): TOpenApiSchema {
  const properties: Record<string, TOpenApiSchema> = {};
  for (const field of fields) {
    properties[field.name] = fieldSchema(field);
  }

  const required =
    mode === "update"
      ? []
      : fields
          .filter((field) =>
            mode === "create"
              ? !field.isOptional && !field.hasDefault
              : !field.isOptional,
          )
          .map((field) => field.name);

  return {
    type: "object",
    properties,
    additionalProperties: false,
    ...(required.length > 0 ? { required } : {}),
  };
}

function securityFor(publicRead: boolean): TOpenApiSchema[] {
  return publicRead ? [] : [{ bearerAuth: [] }];
}

function readErrors(
  publicRead: boolean,
  includeNotFound: boolean,
): TOpenApiResponses {
  return {
    "400": responseRef("ValidationError"),
    ...(publicRead ? {} : { "401": responseRef("Unauthorized") }),
    ...(includeNotFound ? { "404": responseRef("NotFound") } : {}),
    "500": responseRef("InternalError"),
  };
}

function writeErrors(includeNotFound: boolean): TOpenApiResponses {
  return {
    "400": responseRef("ValidationError"),
    "401": responseRef("Unauthorized"),
    "403": responseRef("Forbidden"),
    ...(includeNotFound ? { "404": responseRef("NotFound") } : {}),
    "409": responseRef("Conflict"),
    "500": responseRef("InternalError"),
  };
}

function buildListOperation(meta: IModuleMetadata): TOpenApiSchema {
  const filterParameters = meta.listFilters.flatMap((filter) => {
    if (filter.kind === "boolean") {
      return [
        {
          name: filter.name,
          in: "query",
          required: false,
          schema: { type: "string", enum: ["true", "false"] },
          description: `Filter by ${filter.name}.`,
        },
      ];
    }
    if (filter.kind === "enum") {
      return [
        {
          name: filter.name,
          in: "query",
          required: false,
          schema: { type: "string", enum: filter.enumValues ?? [] },
          description: `Filter by exact ${filter.name}.`,
        },
      ];
    }
    if (filter.kind === "dateRange") {
      return [
        {
          name: filter.fromName ?? `${filter.name}From`,
          in: "query",
          required: false,
          schema: { type: "string", format: "date-time" },
          description: `Filter by ${filter.name} greater than or equal to this ISO timestamp.`,
        },
        {
          name: filter.toName ?? `${filter.name}To`,
          in: "query",
          required: false,
          schema: { type: "string", format: "date-time" },
          description: `Filter by ${filter.name} less than or equal to this ISO timestamp.`,
        },
      ];
    }
    return [
      {
        name: filter.name,
        in: "query",
        required: false,
        schema: { type: "string" },
        description: `Filter by exact ${filter.name}.`,
      },
    ];
  });

  return {
    tags: [meta.tag],
    summary: `List ${meta.modelName} records`,
    description: `${meta.description} Supports search, pagination, and sorting.`,
    operationId: `list${meta.modelName}`,
    security: securityFor(meta.publicRead),
    parameters: [
      parameterRef("Page"),
      parameterRef("Limit"),
      {
        name: "q",
        in: "query",
        required: false,
        schema: { type: "string" },
        description: "Case-insensitive search across string fields.",
      },
      ...filterParameters,
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: {
          type: "string",
          enum: meta.sortFields,
          default: meta.defaultSort,
        },
        description: "Field used for sorting.",
      },
      parameterRef("SortOrder"),
    ],
    responses: {
      "200": jsonResponse(
        `${meta.modelName} records fetched successfully.`,
        successEnvelope(ref(`${meta.modelName}Response`), true),
      ),
      ...readErrors(meta.publicRead, false),
    },
  };
}

function buildGetOperation(meta: IModuleMetadata): TOpenApiSchema {
  return {
    tags: [meta.tag],
    summary: `Get ${meta.modelName} by id`,
    description: meta.description,
    operationId: `get${meta.modelName}`,
    security: securityFor(meta.publicRead),
    parameters: [parameterRef("IdPath")],
    responses: {
      "200": jsonResponse(
        `${meta.modelName} fetched successfully.`,
        successEnvelope(ref(`${meta.modelName}Response`), false),
      ),
      ...readErrors(meta.publicRead, true),
    },
  };
}

function buildCreateOperation(meta: IModuleMetadata): TOpenApiSchema {
  return {
    tags: [meta.tag],
    summary: `Create ${meta.modelName}`,
    description: meta.appendOnly
      ? `${meta.description} This model is append-only.`
      : meta.description,
    operationId: `create${meta.modelName}`,
    security: [{ bearerAuth: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: ref(`${meta.modelName}Create`),
        },
      },
    },
    responses: {
      "201": jsonResponse(
        `${meta.modelName} created successfully.`,
        successEnvelope(ref(`${meta.modelName}Response`), false),
      ),
      ...writeErrors(false),
    },
  };
}

function buildUpdateOperation(meta: IModuleMetadata): TOpenApiSchema {
  return {
    tags: [meta.tag],
    summary: `Update ${meta.modelName}`,
    description: meta.description,
    operationId: `update${meta.modelName}`,
    security: [{ bearerAuth: [] }],
    parameters: [parameterRef("IdPath")],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: ref(`${meta.modelName}Update`),
        },
      },
    },
    responses: {
      "200": jsonResponse(
        `${meta.modelName} updated successfully.`,
        successEnvelope(ref(`${meta.modelName}Response`), false),
      ),
      ...writeErrors(true),
    },
  };
}

function buildDeleteOperation(meta: IModuleMetadata): TOpenApiSchema {
  return {
    tags: [meta.tag],
    summary: `Delete ${meta.modelName}`,
    description: meta.description,
    operationId: `delete${meta.modelName}`,
    security: [{ bearerAuth: [] }],
    parameters: [parameterRef("IdPath")],
    responses: {
      "200": jsonResponse(
        `${meta.modelName} deleted successfully.`,
        successEnvelope({}, false),
      ),
      ...writeErrors(true),
    },
  };
}

function buildShipmentCreateOperation(): TOpenApiSchema {
  return {
    tags: ["Shipping"],
    summary: "Create a shipment",
    description:
      "Creates a PENDING shipment for a PREPARING order. The shipment " +
      "number is allocated server-side, only one active shipment is allowed " +
      "per order, and the order status does not change until PICKED_UP.",
    operationId: "createShipment",
    security: [{ bearerAuth: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["orderId", "carrierId", "expectedCost"],
            additionalProperties: false,
            properties: {
              orderId: { type: "string", minLength: 1 },
              carrierId: { type: "string", minLength: 1 },
              trackingNumber: {
                type: "string",
                minLength: 1,
                maxLength: 200,
                nullable: true,
              },
              expectedCost: {
                type: "string",
                pattern: "^\\d+(?:\\.\\d+)?$",
              },
              codAmount: {
                type: "string",
                pattern: "^\\d+(?:\\.\\d+)?$",
                nullable: true,
              },
              etaMinDays: { type: "integer", minimum: 0, nullable: true },
              etaMaxDays: { type: "integer", minimum: 0, nullable: true },
              notes: {
                type: "string",
                minLength: 1,
                maxLength: 2000,
                nullable: true,
              },
            },
          },
        },
      },
    },
    responses: {
      "201": jsonResponse(
        "Shipment created successfully.",
        successEnvelope(ref("ShipmentResponse"), false),
      ),
      ...writeErrors(false),
    },
  };
}

function buildInvoiceIssueOperation(): TOpenApiSchema {
  return {
    tags: ["Invoices"],
    summary: "Issue an invoice",
    description:
      "Manually issues the single active invoice for an order. The order must " +
      "be CONFIRMED/PREPARING/SHIPPED/DELIVERED and its payment CONFIRMED " +
      "(including a settled COD payment). Lines are snapshotted from the " +
      "order items and the invoice number is allocated server-side.",
    operationId: "issueInvoice",
    security: [{ bearerAuth: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["orderId"],
            additionalProperties: false,
            properties: {
              orderId: { type: "string", minLength: 1 },
            },
          },
        },
      },
    },
    responses: {
      "201": jsonResponse(
        "Invoice issued successfully.",
        successEnvelope(ref("InvoiceResponse"), false),
      ),
      ...writeErrors(false),
    },
  };
}

function buildAdminOrderViewOperation(): TOpenApiSchema {
  return {
    tags: ["Admin Views"],
    summary: "Get aggregate order details",
    description:
      "Returns the order, customer, items, address snapshot, shipments with " +
      "their status history, latest invoice, ordered status history and " +
      "allowed next statuses in one response. The order includes the Day 13A " +
      "pricing split and a filtered incentive snapshot. Payments include " +
      "review fields only for OWNER/ADMIN; STAFF receives an empty payments " +
      "array (Q-D13-4).",
    operationId: "getAdminOrderView",
    security: [{ bearerAuth: [] }],
    parameters: [parameterRef("IdPath")],
    responses: {
      "200": jsonResponse(
        "Admin order details fetched successfully.",
        successEnvelope(ref("AdminOrderViewResponse"), false),
      ),
      ...readErrors(false, true),
      "403": responseRef("Forbidden"),
    },
  };
}

function buildAdminProductsOperation(): TOpenApiSchema {
  return {
    tags: ["Admin Views"],
    summary: "List rich product rows",
    description:
      "Dashboard product listing with the primary image, minimum package " +
      "price, package count, primary subcategory and status. Supports the " +
      "G1 product filters and pagination capped at 100.",
    operationId: "listAdminProducts",
    security: [{ bearerAuth: [] }],
    parameters: [
      parameterRef("Page"),
      parameterRef("Limit"),
      {
        name: "q",
        in: "query",
        required: false,
        schema: { type: "string" },
        description: "Case-insensitive search across product text fields.",
      },
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          type: "string",
          enum: ["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"],
        },
      },
      {
        name: "productType",
        in: "query",
        required: false,
        schema: {
          type: "string",
          enum: ["FINISHED", "PREDEFINED_BUNDLE"],
        },
      },
      {
        name: "primarySubcategoryId",
        in: "query",
        required: false,
        schema: { type: "string" },
      },
      {
        name: "isFeatured",
        in: "query",
        required: false,
        schema: { type: "string", enum: ["true", "false"] },
      },
      {
        name: "sortBy",
        in: "query",
        required: false,
        schema: { type: "string" },
      },
      {
        name: "sortOrder",
        in: "query",
        required: false,
        schema: { type: "string", enum: ["asc", "desc"] },
      },
    ],
    responses: {
      "200": jsonResponse(
        "Admin products fetched successfully.",
        successEnvelope(ref("AdminProductListItem"), true),
      ),
      ...readErrors(false, false),
      "403": responseRef("Forbidden"),
    },
  };
}

function buildAdminOrdersOperation(): TOpenApiSchema {
  return {
    tags: ["Admin Views"],
    summary: "List admin order rows",
    description:
      "Dashboard order queue with customer summary, payment method, item " +
      "count and the current active shipment status. Supports status and " +
      "payment-status filters, a placed-at date range, text search on order " +
      "number/name/phone, and pagination capped at 100. Tracking tokens and " +
      "internal attribution fields are never returned.",
    operationId: "listAdminOrders",
    security: [{ bearerAuth: [] }],
    parameters: [
      parameterRef("Page"),
      parameterRef("Limit"),
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          type: "string",
          enum: [
            "RECEIVED",
            "CONFIRMED",
            "PREPARING",
            "SHIPPED",
            "DELIVERED",
            "CANCELED",
            "FAILED_DELIVERY",
          ],
        },
      },
      {
        name: "paymentStatus",
        in: "query",
        required: false,
        schema: {
          type: "string",
          enum: [
            "PENDING",
            "PROOF_UPLOADED",
            "CONFIRMED",
            "REJECTED",
            "CANCELED",
          ],
        },
      },
      {
        name: "createdFrom",
        in: "query",
        required: false,
        schema: { type: "string", format: "date-time" },
        description: "Inclusive lower bound on placedAt.",
      },
      {
        name: "createdTo",
        in: "query",
        required: false,
        schema: { type: "string", format: "date-time" },
        description: "Inclusive upper bound on placedAt.",
      },
      {
        name: "q",
        in: "query",
        required: false,
        schema: { type: "string", minLength: 1, maxLength: 200 },
        description: "Case-insensitive search on order number, name or phone.",
      },
    ],
    responses: {
      "200": jsonResponse(
        "Admin orders fetched successfully.",
        successEnvelope(ref("AdminOrderListItem"), true),
      ),
      ...readErrors(false, false),
      "403": responseRef("Forbidden"),
    },
  };
}

function buildPaths(): Record<string, TOpenApiSchema> {
  const paths: Record<string, TOpenApiSchema> = {
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login with employee credentials",
        operationId: "login",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: ref("LoginRequest"),
            },
          },
        },
        responses: {
          "200": jsonResponse(
            "Login successful.",
            successEnvelope(ref("LoginPayload"), false),
          ),
          "400": responseRef("ValidationError"),
          "401": responseRef("Unauthorized"),
          "500": responseRef("InternalError"),
        },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get the authenticated employee",
        operationId: "getCurrentEmployee",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": jsonResponse(
            "Employee fetched successfully.",
            successEnvelope(ref("AuthEmployee"), false),
          ),
          "401": responseRef("Unauthorized"),
          "404": responseRef("NotFound"),
          "500": responseRef("InternalError"),
        },
      },
    },
    "/products/import": {
      post: {
        tags: ["Catalog"],
        summary: "Import products from a CSV file",
        description:
          "Creates products from CSV rows. Each row may also create one " +
          "ProductPackage when a sku is supplied. Invalid rows are reported " +
          "per row while valid rows are imported.",
        operationId: "importProducts",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["file"],
                properties: {
                  file: {
                    type: "string",
                    format: "binary",
                    description: "UTF-8 CSV file, maximum 5 MB.",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": jsonResponse(
            "Product import completed.",
            successEnvelope(ref("ProductImportResult"), false),
          ),
          "400": responseRef("ValidationError"),
          "401": responseRef("Unauthorized"),
          "403": responseRef("Forbidden"),
          "500": responseRef("InternalError"),
        },
      },
    },
    "/product-images/{id}/set-primary": {
      post: {
        tags: ["Catalog"],
        summary: "Set a product image as primary",
        description:
          "Atomically switches the primary image for the product and records " +
          "an audit entry. If the image is already primary, returns success " +
          "without creating a new audit entry.",
        operationId: "setProductImagePrimary",
        security: [{ bearerAuth: [] }],
        parameters: [parameterRef("IdPath")],
        responses: {
          "200": jsonResponse(
            "ProductImage primary status updated successfully.",
            successEnvelope(ref("ProductImageResponse"), false),
          ),
          ...writeErrors(true),
        },
      },
    },
    "/product-images/reorder": {
      post: {
        tags: ["Catalog"],
        summary: "Swap the display order of two images of the same product",
        description:
          "Atomically swaps sortOrder between two product images in a single " +
          "transaction and records an audit entry. Both images must exist and " +
          "belong to the same product; unknown body fields are rejected.",
        operationId: "reorderProductImages",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["imageIdA", "imageIdB"],
                additionalProperties: false,
                properties: {
                  imageIdA: { type: "string", minLength: 1 },
                  imageIdB: { type: "string", minLength: 1 },
                },
              },
            },
          },
        },
        responses: {
          "200": jsonResponse(
            "ProductImage order updated successfully.",
            successEnvelope(
              { type: "array", items: ref("ProductImageResponse") },
              false,
            ),
          ),
          ...writeErrors(true),
        },
      },
    },
    "/orders/{id}/status": {
      post: {
        tags: ["Orders"],
        summary: "Change an order status",
        description:
          "Applies the approved order status transition map, writes an " +
          "OrderStatusHistory row and an audit entry, and updates the cached " +
          "customer statistics on delivery — all in one transaction. " +
      "SHIPPED is reserved for the shipment PICKED_UP event (G4) and is " +
      "rejected when requested manually. A cancellation reason is " +
      "required when status is CANCELED. While the order has an active " +
      "shipment (PENDING/PREPARING/PICKED_UP/IN_TRANSIT/OUT_FOR_DELIVERY) " +
      "a CANCELED request is rejected with ORDER_HAS_ACTIVE_SHIPMENT.",
        operationId: "changeOrderStatus",
        security: [{ bearerAuth: [] }],
        parameters: [parameterRef("IdPath")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                additionalProperties: false,
                properties: {
                  status: {
                    type: "string",
                    enum: [
                      "RECEIVED",
                      "CONFIRMED",
                      "PREPARING",
                      "SHIPPED",
                      "DELIVERED",
                      "CANCELED",
                      "FAILED_DELIVERY",
                    ],
                  },
                  reason: { type: "string", minLength: 1, maxLength: 1000 },
                  note: { type: "string", minLength: 1, maxLength: 2000 },
                },
              },
            },
          },
        },
        responses: {
          "200": jsonResponse(
            "Order status updated successfully.",
            successEnvelope(ref("OrderResponse"), false),
          ),
          ...writeErrors(true),
        },
      },
    },
    "/payments/{id}/confirm": {
      post: {
        tags: ["Payments"],
        summary: "Confirm an online transfer payment",
        description:
          "Confirms a payment that is PROOF_UPLOADED: it records " +
          "confirmedAt and the reviewing employee from the JWT, refreshes " +
          "the cached Order.paymentStatus and writes an audit entry in the " +
          "same transaction. COD payments are settled with their shipment " +
          "(G4) and cannot be confirmed here. Confirming an already " +
          "confirmed payment returns 409 without a duplicate audit entry.",
        operationId: "confirmPayment",
        security: [{ bearerAuth: [] }],
        parameters: [parameterRef("IdPath")],
        responses: {
          "200": jsonResponse(
            "Payment confirmed successfully.",
            successEnvelope(
              {
                type: "object",
                required: ["payment", "orderPaymentStatus"],
                properties: {
                  payment: ref("PaymentResponse"),
                  orderPaymentStatus: {
                    type: "string",
                    enum: [
                      "PENDING",
                      "PROOF_UPLOADED",
                      "CONFIRMED",
                      "REJECTED",
                      "CANCELED",
                    ],
                  },
                },
              },
              false,
            ),
          ),
          ...writeErrors(true),
        },
      },
    },
    "/payments/{id}/reject": {
      post: {
        tags: ["Payments"],
        summary: "Reject an online transfer payment",
        description:
          "Rejects a payment that is PROOF_UPLOADED. A reason is required " +
          "and is stored on the payment and in the audit entry; the cached " +
          "Order.paymentStatus is refreshed in the same transaction. The " +
          "customer can submit a new proof afterwards through the existing " +
          "store flow, which creates a fresh payment attempt.",
        operationId: "rejectPayment",
        security: [{ bearerAuth: [] }],
        parameters: [parameterRef("IdPath")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["reason"],
                additionalProperties: false,
                properties: {
                  reason: { type: "string", minLength: 1, maxLength: 1000 },
                },
              },
            },
          },
        },
        responses: {
          "200": jsonResponse(
            "Payment rejected successfully.",
            successEnvelope(
              {
                type: "object",
                required: ["payment", "orderPaymentStatus"],
                properties: {
                  payment: ref("PaymentResponse"),
                  orderPaymentStatus: {
                    type: "string",
                    enum: [
                      "PENDING",
                      "PROOF_UPLOADED",
                      "CONFIRMED",
                      "REJECTED",
                      "CANCELED",
                    ],
                  },
                },
              },
              false,
            ),
          ),
          ...writeErrors(true),
        },
      },
    },
    "/shipments/{id}/status": {
      post: {
        tags: ["Shipping"],
        summary: "Change a shipment status",
        description:
          "Applies the approved shipment transition map. PICKED_UP moves " +
          "the order to SHIPPED, DELIVERED moves it to DELIVERED and FAILED " +
          "moves it to FAILED_DELIVERY through the audited order service in " +
          "the same transaction. Shipment history and audit entries are " +
          "written for every change.",
        operationId: "changeShipmentStatus",
        security: [{ bearerAuth: [] }],
        parameters: [parameterRef("IdPath")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                additionalProperties: false,
                properties: {
                  status: {
                    type: "string",
                    enum: [
                      "PENDING",
                      "PREPARING",
                      "PICKED_UP",
                      "IN_TRANSIT",
                      "OUT_FOR_DELIVERY",
                      "DELIVERED",
                      "FAILED",
                      "CANCELED",
                    ],
                  },
                  reason: { type: "string", minLength: 1, maxLength: 1000 },
                  note: { type: "string", minLength: 1, maxLength: 2000 },
                },
              },
            },
          },
        },
        responses: {
          "200": jsonResponse(
            "Shipment status updated successfully.",
            successEnvelope(ref("ShipmentResponse"), false),
          ),
          ...writeErrors(true),
        },
      },
    },
    "/shipments/{id}/cod-settlement": {
      post: {
        tags: ["Shipping"],
        summary: "Settle a shipment COD payment",
        description:
          "Settles a DELIVERED shipment exactly once. The pending COD payment " +
          "is confirmed, the order payment status is refreshed, and the " +
          "shipment COD fields plus audit entries are written in one " +
          "transaction. O-4 is open, so codCollected equals codAmount.",
        operationId: "settleCod",
        security: [{ bearerAuth: [] }],
        parameters: [parameterRef("IdPath")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["reference"],
                additionalProperties: false,
                properties: {
                  reference: { type: "string", minLength: 1, maxLength: 200 },
                },
              },
            },
          },
        },
        responses: {
          "200": jsonResponse(
            "COD settled successfully.",
            successEnvelope(ref("ShipmentResponse"), false),
          ),
          ...writeErrors(true),
        },
      },
    },
    "/invoices/{id}/void": {
      post: {
        tags: ["Invoices"],
        summary: "Void an issued invoice",
        description:
          "Voids an ISSUED invoice with a required reason and writes an audit " +
          "entry. Invoices are never deleted. A voided invoice may be " +
          "reissued because the partial unique index only covers ISSUED rows.",
        operationId: "voidInvoice",
        security: [{ bearerAuth: [] }],
        parameters: [parameterRef("IdPath")],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["reason"],
                additionalProperties: false,
                properties: {
                  reason: { type: "string", minLength: 1, maxLength: 1000 },
                },
              },
            },
          },
        },
        responses: {
          "200": jsonResponse(
            "Invoice voided successfully.",
            successEnvelope(ref("InvoiceResponse"), false),
          ),
          ...writeErrors(true),
        },
      },
    },
  };

  for (const meta of exposedMetadata) {
    const collectionPath: TOpenApiSchema = {
      get: buildListOperation(meta),
    };
    if (!noCreateRoutes.has(meta.modelName)) {
      collectionPath.post = buildCreateOperation(meta);
    }
    const itemPath: TOpenApiSchema = {
      get: buildGetOperation(meta),
    };

    if (!meta.appendOnly) {
      itemPath.patch = buildUpdateOperation(meta);
      if (!noDeleteRoutes.has(meta.modelName)) {
        itemPath.delete = buildDeleteOperation(meta);
      }
    }

    paths[`/${meta.route}`] = collectionPath;
    paths[`/${meta.route}/{id}`] = itemPath;
  }

  paths["/shipments"] = {
    ...(paths["/shipments"] ?? {}),
    post: buildShipmentCreateOperation(),
  };
  paths["/invoices"] = {
    ...(paths["/invoices"] ?? {}),
    post: buildInvoiceIssueOperation(),
  };
  paths["/admin-views/orders"] = {
    get: buildAdminOrdersOperation(),
  };
  paths["/admin-views/orders/{id}"] = {
    get: buildAdminOrderViewOperation(),
  };
  paths["/admin-views/products"] = {
    get: buildAdminProductsOperation(),
  };
  paths["/admin-views/payments/summary"] = {
    get: {
      tags: ["Admin Views"],
      summary: "Get totals for confirmed online transfers and settled cash payments",
      operationId: "getAdminPaymentSummary",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": jsonResponse("Collected payment totals.", successEnvelope({
          type: "object",
          required: ["online", "cod", "bank", "instapay", "wallets", "unclassified", "currency"],
          properties: {
            online: { type: "string", description: "Total confirmed online transfers." },
            cod: { type: "string", description: "Cash collected through settled shipments." },
            instapay: { type: "string" },
            bank: { type: "string" },
            wallets: { type: "string", description: "Confirmed digital wallet transfers." },
            unclassified: { type: "string", description: "Confirmed online transfers with no known channel." },
            currency: { type: "string" },
          },
        }, false)),
        ...readErrors(false, true),
        "403": responseRef("Forbidden"),
      },
    },
  };

  return {
    ...paths,
    ...buildStorePaths(),
    ...buildReportsPaths(),
    ...buildMerchantSettingsPaths(),
  };
}

function buildModelSchemas(): Record<string, TOpenApiSchema> {
  const schemas: Record<string, TOpenApiSchema> = {};
  for (const meta of exposedMetadata) {
    schemas[`${meta.modelName}Response`] = objectSchema(
      meta.responseFields,
      "response",
    );
    schemas[`${meta.modelName}Create`] = objectSchema(
      meta.createFields,
      "create",
    );
    schemas[`${meta.modelName}Update`] = objectSchema(
      meta.updateFields,
      "update",
    );
  }
  return schemas;
}

const uniqueTags = [
  "Auth",
  ...Array.from(new Set(exposedMetadata.map((meta) => meta.tag))),
  "Store",
  "Store Auth",
  "Store Cart",
  "Store Catalog",
  "Store Content",
  "Store Payments",
  "Store Shipping",
  "Uploads",
  "Admin Views",
];

const adminViewSchemas: Record<string, TOpenApiSchema> = {
  AdminOrderViewResponse: {
    type: "object",
    required: [
      "order",
      "customer",
      "items",
      "address",
      "payments",
      "shipments",
      "invoice",
      "statusHistory",
      "allowedNextStatuses",
    ],
    properties: {
      order: {
        type: "object",
        required: [
          "id",
          "orderNumber",
          "status",
          "paymentStatus",
          "placedAt",
          "subtotal",
          "discountTotal",
          "shippingTotal",
          "taxTotal",
          "grandTotal",
          "createdAt",
          "updatedAt",
        ],
        properties: {
          id: { type: "string" },
          orderNumber: { type: "string" },
          status: {
            type: "string",
            enum: [
              "RECEIVED",
              "CONFIRMED",
              "PREPARING",
              "SHIPPED",
              "DELIVERED",
              "CANCELED",
              "FAILED_DELIVERY",
            ],
          },
          paymentStatus: {
            type: "string",
            enum: [
              "PENDING",
              "PROOF_UPLOADED",
              "CONFIRMED",
              "REJECTED",
              "CANCELED",
            ],
          },
          placedAt: { type: "string", format: "date-time" },
          confirmedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          preparedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          shippedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          deliveredAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          canceledAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          cancelReason: { type: "string", nullable: true },
          subtotal: { type: "string" },
          discountTotal: { type: "string" },
          shippingTotal: { type: "string" },
          taxTotal: { type: "string" },
          grandTotal: { type: "string" },
          originalShippingTotal: { type: "string" },
          couponDiscount: { type: "string" },
          onlinePaymentProductDiscount: { type: "string" },
          onlinePaymentShippingDiscount: { type: "string" },
          freeShippingDiscount: { type: "string" },
          taxableSubtotal: { type: "string" },
          totalSavings: { type: "string" },
          pricingConfigVersion: { type: "string", nullable: true },
          pricingSnapshotAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          incentiveSnapshot: {
            type: "object",
            nullable: true,
            additionalProperties: true,
            description:
              "Filtered pricing outcome (type, value, reason and time). " +
              "Internal selectors, IDs and combination flags are stripped.",
          },
          customerNotes: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      customer: {
        type: "object",
        required: ["id", "firstName", "lastName", "phone", "email", "isGuest"],
        properties: {
          id: { type: "string" },
          firstName: { type: "string", nullable: true },
          lastName: { type: "string", nullable: true },
          phone: { type: "string", nullable: true },
          email: { type: "string", format: "email", nullable: true },
          isGuest: { type: "boolean" },
        },
      },
      items: {
        type: "array",
        items: {
          type: "object",
          required: [
            "id",
            "productNameArSnapshot",
            "skuSnapshot",
            "quantity",
            "unitPrice",
            "discountAmount",
            "taxAmount",
            "lineTotal",
            "createdAt",
            "updatedAt",
          ],
          properties: {
            id: { type: "string" },
            productId: { type: "string", nullable: true },
            productPackageId: { type: "string", nullable: true },
            productNameArSnapshot: { type: "string" },
            productNameEnSnapshot: { type: "string", nullable: true },
            packageNameArSnapshot: { type: "string", nullable: true },
            packageNameEnSnapshot: { type: "string", nullable: true },
            skuSnapshot: { type: "string" },
            quantity: { type: "string" },
            unitPrice: { type: "string" },
            discountAmount: { type: "string" },
            taxRateSnapshot: { type: "string", nullable: true },
            taxAmount: { type: "string" },
            lineTotal: { type: "string" },
            bundleSnapshot: {
              type: "object",
              nullable: true,
              additionalProperties: true,
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
      },
      address: {
        type: "object",
        nullable: true,
        properties: {
          id: { type: "string" },
          recipientName: { type: "string" },
          phone: { type: "string" },
          governorate: { type: "string" },
          city: { type: "string" },
          district: { type: "string", nullable: true },
          street: { type: "string" },
          building: { type: "string", nullable: true },
          floor: { type: "string", nullable: true },
          landmark: { type: "string", nullable: true },
          latitude: { type: "string", nullable: true },
          longitude: { type: "string", nullable: true },
        },
      },
      payments: {
        type: "array",
        description:
          "Payment review data. Always empty for STAFF because Payment " +
          "reads are OWNER/ADMIN-only (Q-D13-4).",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            method: {
              type: "string",
              enum: ["ONLINE_TRANSFER", "COD"],
            },
            status: {
              type: "string",
              enum: [
                "PENDING",
                "PROOF_UPLOADED",
                "CONFIRMED",
                "REJECTED",
                "CANCELED",
              ],
            },
            amount: { type: "string" },
            proofImageUrl: { type: "string", nullable: true },
            proofUploadedAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            confirmedAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            confirmedByEmployeeId: { type: "string", nullable: true },
            rejectionReason: { type: "string", nullable: true },
            transactionReference: { type: "string", nullable: true },
            notes: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
      },
      shipments: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            shipmentNumber: { type: "string" },
            carrierId: { type: "string" },
            trackingNumber: { type: "string", nullable: true },
            status: {
              type: "string",
              enum: [
                "PENDING",
                "PREPARING",
                "PICKED_UP",
                "IN_TRANSIT",
                "OUT_FOR_DELIVERY",
                "DELIVERED",
                "FAILED",
                "CANCELED",
              ],
            },
            expectedCost: { type: "string", nullable: true },
            actualCost: { type: "string", nullable: true },
            codAmount: { type: "string", nullable: true },
            codCollected: { type: "string", nullable: true },
            codSettledAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            codSettlementReference: { type: "string", nullable: true },
            shippedAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            deliveredAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            etaMinDays: { type: "integer", nullable: true },
            etaMaxDays: { type: "integer", nullable: true },
            notes: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            statusHistory: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  fromStatus: {
                    type: "string",
                    nullable: true,
                    enum: [
                      "PENDING",
                      "PREPARING",
                      "PICKED_UP",
                      "IN_TRANSIT",
                      "OUT_FOR_DELIVERY",
                      "DELIVERED",
                      "FAILED",
                      "CANCELED",
                    ],
                  },
                  toStatus: {
                    type: "string",
                    enum: [
                      "PENDING",
                      "PREPARING",
                      "PICKED_UP",
                      "IN_TRANSIT",
                      "OUT_FOR_DELIVERY",
                      "DELIVERED",
                      "FAILED",
                      "CANCELED",
                    ],
                  },
                  changedByEmployeeId: { type: "string", nullable: true },
                  notes: { type: "string", nullable: true },
                  createdAt: { type: "string", format: "date-time" },
                },
              },
            },
          },
        },
      },
      invoice: {
        type: "object",
        nullable: true,
        description: "Latest invoice for the order, if one exists.",
        properties: {
          id: { type: "string" },
          invoiceNumber: { type: "string" },
          status: { type: "string", enum: ["ISSUED", "VOID"] },
          issuedAt: { type: "string", format: "date-time" },
          issuedByEmployeeId: { type: "string", nullable: true },
          sellerName: { type: "string" },
          sellerTaxNumber: { type: "string", nullable: true },
          customerName: { type: "string" },
          customerPhone: { type: "string" },
          customerEmail: { type: "string", nullable: true },
          subtotal: { type: "string" },
          discountTotal: { type: "string" },
          shippingTotal: { type: "string" },
          taxTotal: { type: "string" },
          grandTotal: { type: "string" },
          taxRateSnapshot: { type: "string", nullable: true },
          notes: { type: "string", nullable: true },
          voidedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          voidReason: { type: "string", nullable: true },
          pdfUrl: { type: "string", nullable: true },
          pdfGeneratedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          lines: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                descriptionAr: { type: "string" },
                descriptionEn: { type: "string", nullable: true },
                sku: { type: "string" },
                quantity: { type: "string" },
                unitPrice: { type: "string" },
                discountAmount: { type: "string" },
                taxRate: { type: "string", nullable: true },
                taxAmount: { type: "string" },
                lineTotal: { type: "string" },
              },
            },
          },
        },
      },
      statusHistory: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            fromStatus: {
              type: "string",
              nullable: true,
              enum: [
                "RECEIVED",
                "CONFIRMED",
                "PREPARING",
                "SHIPPED",
                "DELIVERED",
                "CANCELED",
                "FAILED_DELIVERY",
              ],
            },
            toStatus: {
              type: "string",
              enum: [
                "RECEIVED",
                "CONFIRMED",
                "PREPARING",
                "SHIPPED",
                "DELIVERED",
                "CANCELED",
                "FAILED_DELIVERY",
              ],
            },
            changedByEmployeeId: { type: "string", nullable: true },
            notes: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
          },
        },
      },
      allowedNextStatuses: {
        type: "array",
        items: {
          type: "string",
          enum: [
            "RECEIVED",
            "CONFIRMED",
            "PREPARING",
            "SHIPPED",
            "DELIVERED",
            "CANCELED",
            "FAILED_DELIVERY",
          ],
        },
      },
    },
  },
  AdminOrderListItem: {
    type: "object",
    required: [
      "id",
      "orderNumber",
      "status",
      "paymentStatus",
      "placedAt",
      "grandTotal",
      "customer",
      "paymentMethod",
      "itemsCount",
      "activeShipmentStatus",
    ],
    properties: {
      id: { type: "string" },
      orderNumber: { type: "string" },
      status: {
        type: "string",
        enum: [
          "RECEIVED",
          "CONFIRMED",
          "PREPARING",
          "SHIPPED",
          "DELIVERED",
          "CANCELED",
          "FAILED_DELIVERY",
        ],
      },
      paymentStatus: {
        type: "string",
        enum: [
          "PENDING",
          "PROOF_UPLOADED",
          "CONFIRMED",
          "REJECTED",
          "CANCELED",
        ],
      },
      placedAt: { type: "string", format: "date-time" },
      grandTotal: { type: "string" },
      customer: {
        type: "object",
        required: ["firstName", "lastName", "phone", "isGuest"],
        properties: {
          firstName: { type: "string", nullable: true },
          lastName: { type: "string", nullable: true },
          phone: { type: "string", nullable: true },
          isGuest: { type: "boolean" },
        },
      },
      paymentMethod: {
        type: "string",
        nullable: true,
        enum: ["ONLINE_TRANSFER", "COD"],
      },
      itemsCount: { type: "integer", minimum: 0 },
      items: {
        type: "array",
        items: {
          type: "object",
          properties: {
            productNameArSnapshot: { type: "string" },
            productNameEnSnapshot: { type: "string", nullable: true },
            packageNameArSnapshot: { type: "string", nullable: true },
            packageNameEnSnapshot: { type: "string", nullable: true },
            quantity: { type: "string" },
          },
        },
      },
      activeShipmentStatus: {
        type: "string",
        nullable: true,
        enum: [
          "PENDING",
          "PREPARING",
          "PICKED_UP",
          "IN_TRANSIT",
          "OUT_FOR_DELIVERY",
          "DELIVERED",
          "FAILED",
          "CANCELED",
        ],
      },
    },
  },
  AdminProductListItem: {
    type: "object",
    required: [
      "id",
      "nameAr",
      "slug",
      "productType",
      "status",
      "isFeatured",
      "primaryImage",
      "minPackagePrice",
      "packageCount",
      "subcategory",
    ],
    properties: {
      id: { type: "string" },
      nameAr: { type: "string" },
      nameEn: { type: "string", nullable: true },
      slug: { type: "string" },
      productType: {
        type: "string",
        enum: ["FINISHED", "PREDEFINED_BUNDLE"],
      },
      status: {
        type: "string",
        enum: ["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"],
      },
      brand: { type: "string", nullable: true },
      isFeatured: { type: "boolean" },
      primaryImage: {
        type: "object",
        nullable: true,
        properties: {
          id: { type: "string" },
          url: { type: "string" },
          altAr: { type: "string", nullable: true },
          altEn: { type: "string", nullable: true },
        },
      },
      minPackagePrice: { type: "string", nullable: true },
      packageCount: { type: "integer", minimum: 0 },
      subcategory: {
        type: "object",
        properties: {
          id: { type: "string" },
          nameAr: { type: "string" },
          nameEn: { type: "string", nullable: true },
        },
      },
    },
  },
};

const schemas: Record<string, TOpenApiSchema> = {
  ...storeSchemas,
  ...adminViewSchemas,
  ...merchantSettingsSchemas,
  ErrorResponse: {
    type: "object",
    required: ["success", "message", "code"],
    properties: {
      success: { type: "boolean", example: false },
      message: { type: "string", example: "Validation failed" },
      code: {
        type: "string",
        example: "VALIDATION_ERROR",
        description: "Machine-readable application error code.",
      },
      details: {
        type: "object",
        nullable: true,
        additionalProperties: true,
        description: "Optional structured error details.",
      },
    },
  },
  PaginationMeta: {
    type: "object",
    required: [
      "page",
      "limit",
      "total",
      "totalPages",
      "hasNextPage",
      "hasPreviousPage",
    ],
    properties: {
      page: { type: "integer", minimum: 1, example: 1 },
      limit: { type: "integer", minimum: 1, maximum: 100, example: 20 },
      total: { type: "integer", minimum: 0, example: 0 },
      totalPages: { type: "integer", minimum: 0, example: 0 },
      hasNextPage: { type: "boolean", example: false },
      hasPreviousPage: { type: "boolean", example: false },
    },
  },
  LoginRequest: {
    type: "object",
    required: ["email", "password"],
    properties: {
      email: {
        type: "string",
        format: "email",
        example: "owner@om-eman.local",
      },
      password: { type: "string", format: "password", minLength: 1 },
    },
  },
  AuthEmployee: {
    type: "object",
    required: ["id", "fullName", "email", "phone", "role"],
    properties: {
      id: { type: "string", example: "cm00000000000000000000000" },
      fullName: { type: "string", example: "Om Eman Owner" },
      email: {
        type: "string",
        format: "email",
        example: "owner@om-eman.local",
      },
      phone: { type: "string", nullable: true, example: "01000000000" },
      role: {
        type: "string",
        enum: ["OWNER", "ADMIN", "STAFF"],
        example: "OWNER",
      },
    },
  },
  LoginPayload: {
    type: "object",
    required: ["employee", "token"],
    properties: {
      employee: ref("AuthEmployee"),
      token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
    },
  },
  ProductImportFieldError: {
    type: "object",
    required: ["field", "message"],
    properties: {
      field: { type: "string", example: "sizeUnit" },
      message: { type: "string", example: "Invalid option" },
    },
  },
  ProductImportRowError: {
    type: "object",
    required: ["row", "message"],
    properties: {
      row: { type: "integer", minimum: 2, example: 3 },
      message: {
        type: "string",
        example: "sizeUnit: Invalid option",
      },
      details: {
        type: "array",
        items: ref("ProductImportFieldError"),
      },
    },
  },
  ProductImportCreatedProduct: {
    type: "object",
    required: ["id", "nameAr", "slug", "packageSku"],
    properties: {
      id: { type: "string", example: "cm00000000000000000000000" },
      nameAr: { type: "string", example: "زعتر بلدي" },
      slug: { type: "string", example: "baladi-thyme" },
      packageSku: {
        type: "string",
        nullable: true,
        example: "THYME-100G",
      },
    },
  },
  ProductImportResult: {
    type: "object",
    required: ["totalRows", "created", "failed", "createdProducts", "errors"],
    properties: {
      totalRows: { type: "integer", minimum: 0, example: 2 },
      created: { type: "integer", minimum: 0, example: 1 },
      failed: { type: "integer", minimum: 0, example: 1 },
      createdProducts: {
        type: "array",
        items: ref("ProductImportCreatedProduct"),
      },
      errors: {
        type: "array",
        items: ref("ProductImportRowError"),
      },
    },
  },
  ...buildModelSchemas(),
};

export const swaggerSpec: Record<string, unknown> = {
  openapi: "3.0.3",
  info: {
    title: `${env.APP_NAME} API`,
    version: "1.0.0",
    description:
      "REST API for Om Eman, an Egyptian store for herbs, spices, and natural " +
      "products. It includes employee authentication, 38 generated CRUD " +
      "modules, and CSV product import. Generated modules are generic CRUD; " +
      "business rules still need a dedicated layer.",
    contact: {
      name: "Om Eman API Support",
      email: "support@om-eman.local",
    },
    license: { name: "Private" },
  },
  servers: [
    { url: "/api", description: "Current server" },
    { url: "http://localhost:3000/api", description: "Local development" },
  ],
  tags: uniqueTags.map((name) => ({
    name,
    description: tagDescriptions[name] ?? `${name} endpoints.`,
  })),
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "JWT access token issued by POST /auth/login.",
      },
      bearerCustomerAuth: {
        type: "http",
        scheme: "bearer",
        description:
          "Opaque customer session token issued by the /store/auth endpoints.",
      },
    },
    schemas,
    parameters: {
      Page: {
        name: "page",
        in: "query",
        schema: { type: "integer", minimum: 1, default: 1 },
        description: "Page number (1-based).",
      },
      Limit: {
        name: "limit",
        in: "query",
        schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        description: "Page size (maximum 100).",
      },
      SortOrder: {
        name: "sortOrder",
        in: "query",
        schema: { type: "string", enum: ["asc", "desc"], default: "desc" },
        description: "Sort direction.",
      },
      IdPath: {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string" },
        description: "Resource identifier (cuid).",
      },
    },
    responses: {
      ValidationError: {
        description: "Request validation failed.",
        content: {
          "application/json": {
            schema: ref("ErrorResponse"),
          },
        },
      },
      Unauthorized: {
        description: "Authentication is required or the token is invalid/expired.",
        content: {
          "application/json": {
            schema: ref("ErrorResponse"),
          },
        },
      },
      Forbidden: {
        description: "The authenticated user does not have permission.",
        content: {
          "application/json": {
            schema: ref("ErrorResponse"),
          },
        },
      },
      NotFound: {
        description: "Resource not found.",
        content: {
          "application/json": {
            schema: ref("ErrorResponse"),
          },
        },
      },
      Conflict: {
        description: "The request conflicts with existing data.",
        content: {
          "application/json": {
            schema: ref("ErrorResponse"),
          },
        },
      },
      InternalError: {
        description: "Unexpected server error.",
        content: {
          "application/json": {
            schema: ref("ErrorResponse"),
          },
        },
      },
    },
  },
  paths: buildPaths(),
};

export default swaggerSpec;
