import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

type TFieldKind = "scalar" | "enum" | "relation";

interface IField {
  name: string;
  type: string;
  isList: boolean;
  isOptional: boolean;
  hasDefault: boolean;
  isId: boolean;
  isUpdatedAt: boolean;
  kind: TFieldKind;
  attributes: string;
}

interface IModel {
  name: string;
  fields: IField[];
}

interface IEnum {
  name: string;
  values: string[];
}

const ROOT = process.cwd();
const SCHEMA_PATH = path.join(ROOT, "prisma", "schema.prisma");
const MODULES_PATH = path.join(ROOT, "src", "modules");
const SPECIALIZED_MODULE_MODELS = new Set(["Product", "ProductPackage", "ProductImage", "ProductBundleComponent", "Promotion"]);
const PRESERVED_MODULE_FOLDERS = new Set([
  ...Array.from(SPECIALIZED_MODULE_MODELS, lowerFirst),
  "auth",
  "productImport",
  "store",
  "reports",
  "uploads",
  "orderActions",
  "operations",
  "campaigns",
  "paymentActions",
  "shipmentActions",
  "invoiceActions",
  "adminViews",
  "merchantSettings",
  "locations",
  "shippingPricing",
]);
// Internal auth infrastructure. Never expose these tables as employee CRUD:
// Session and AuthVerificationToken rows hold token hashes, and AuthAccount
// rows are managed exclusively by the identity services in src/services/.
const EXCLUDED_MODELS = new Set([
  "AuthAccount",
  "Session",
  "AuthVerificationToken",
  "ProductCategory",
  "LocationDataset",
  "Location",
  "ShippingPricingConfig",
  "StockMovement",
  "StockBalance",
  "OperatingExpense",
  "MailCampaign",
  "MailRecipient",
  "GovernorateShippingPrice",
]);

const PRODUCT_IMAGE_REORDER_SCHEMA = `export const reorderProductImagesSchema = z.object({
  imageIdA: z.string().trim().min(1, "imageIdA is required"),
  imageIdB: z.string().trim().min(1, "imageIdB is required"),
}).strict().refine((v) => v.imageIdA !== v.imageIdB, {
  message: "imageIdA and imageIdB must be different",
  path: ["imageIdB"],
});
`;
const PRODUCT_IMAGE_REORDER_TYPE =
  "export type IReorderProductImagesInput = z.infer<typeof reorderProductImagesSchema>;\n";

const passwordModels = new Set(["Employee", "Customer"]);

// Models/fields whose String URL columns hold Cloudinary delivery URLs.
// Everything else ending in "url" keeps the plain .url() rule.
const cloudinaryUrlFields = new Set([
  "ProductImage.url",
  "Category.imageUrl",
  "Subcategory.imageUrl",
  "Banner.imageUrl",
  "Banner.mobileImageUrl",
  "Payment.proofImageUrl",
]);
const appendOnlyModels = new Set([
  "AuditLog",
  "OrderStatusHistory",
  "ShipmentStatusHistory",
  "InvoiceLine",
  "PromotionRedemption",
  "OrderAddressSnapshot",
]);
// Creating these rows is an audited action, never a raw CRUD write. Their
// preserved action routers own POST (shipments) or POST /invoices.
const noCreateModels = new Set(["Shipment", "Invoice"]);
// Invoices are financial documents: void them, never delete them.
const noDeleteModels = new Set(["Invoice"]);
const publicReadModels = new Set([
  "ProductAlias",
  "ProductBundleComponent",
  "SearchSynonym",
  "Banner",
  "StaticPage",
  "Faq",
]);
const restrictedReadModels = new Set(["Payment"]);
const searchExcludedFields = new Set(["Payment.proofImageUrl"]);

type TModuleFilterKind = "string" | "boolean" | "enum" | "dateRange";

interface IModuleFilter {
  name: string;
  kind: TModuleFilterKind;
  enumType?: string;
}

function dateRangeNames(name: string): { from: string; to: string } {
  const base = name.replace(/At$/, "") || name;
  return { from: `${base}From`, to: `${base}To` };
}

const moduleFilters: Record<string, IModuleFilter[]> = {
  ProductPackage: [{ name: "productId", kind: "string" }],
  ProductImage: [{ name: "productId", kind: "string" }],
  Subcategory: [
    { name: "categoryId", kind: "string" },
    { name: "isActive", kind: "boolean" },
  ],
  Category: [{ name: "isActive", kind: "boolean" }],
  ShippingCarrier: [{ name: "isActive", kind: "boolean" }],
  ShippingTariff: [
    { name: "carrierId", kind: "string" },
    { name: "isActive", kind: "boolean" },
  ],
  Order: [
    { name: "status", kind: "enum", enumType: "EOrderStatus" },
    { name: "paymentStatus", kind: "enum", enumType: "EPaymentStatus" },
    { name: "customerId", kind: "string" },
    { name: "createdAt", kind: "dateRange" },
  ],
  Payment: [
    { name: "status", kind: "enum", enumType: "EPaymentStatus" },
    { name: "method", kind: "enum", enumType: "EPaymentMethod" },
    { name: "orderId", kind: "string" },
  ],
  Shipment: [
    { name: "status", kind: "enum", enumType: "EShipmentStatus" },
    { name: "orderId", kind: "string" },
  ],
  Invoice: [
    { name: "status", kind: "enum", enumType: "EInvoiceStatus" },
    { name: "orderId", kind: "string" },
  ],
  Product: [
    { name: "status", kind: "enum", enumType: "EProductStatus" },
    { name: "productType", kind: "enum", enumType: "EProductType" },
    { name: "primarySubcategoryId", kind: "string" },
    { name: "isFeatured", kind: "boolean" },
  ],
  OrderItem: [
    { name: "orderId", kind: "string" },
    { name: "productId", kind: "string" },
  ],
  InvoiceLine: [{ name: "invoiceId", kind: "string" }],
  OrderStatusHistory: [{ name: "orderId", kind: "string" }],
};

function getModuleFilters(model: IModel): IModuleFilter[] {
  const configured = moduleFilters[model.name] ?? [];
  const responseFieldNames = new Set(responseFields(model).map((field) => field.name));
  return configured.filter((filter) => responseFieldNames.has(filter.name));
}

const modelTags: Record<string, string> = {
  Employee: "Employees",
  AuditLog: "Audit",
  Customer: "Customers",
  CustomerAddress: "Customers",
  Cart: "Carts",
  CartItem: "Carts",
  WishlistItem: "Carts",
  Category: "Catalog",
  Subcategory: "Catalog",
  Product: "Catalog",
  ProductImage: "Catalog",
  ProductAlias: "Catalog",
  ProductPackage: "Catalog",
  ProductBundleComponent: "Catalog",
  SearchSynonym: "Search",
  SearchLog: "Search",
  Order: "Orders",
  OrderItem: "Orders",
  OrderStatusHistory: "Orders",
  OrderAddressSnapshot: "Orders",
  Invoice: "Invoices",
  InvoiceLine: "Invoices",
  Payment: "Payments",
  ShippingCarrier: "Shipping",
  ShippingTariff: "Shipping",
  Shipment: "Shipping",
  ShipmentStatusHistory: "Shipping",
  Promotion: "Promotions",
  PromotionTarget: "Promotions",
  Coupon: "Promotions",
  PromotionRedemption: "Promotions",
  MarketingEvent: "Marketing",
  Banner: "Content",
  StaticPage: "Content",
  Faq: "Content",
  Notification: "Notifications",
  SystemSetting: "Settings",
  DocumentSequence: "Settings",
};

function lowerFirst(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function indent(text: string): string {
  return text.replace(/^(?=.)/gm, "  ");
}

function kebab(value: string): string {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function plural(value: string): string {
  if (value.endsWith("y")) return `${value.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh)$/.test(value)) return `${value}es`;
  return `${value}s`;
}

function modelRoute(modelName: string): string {
  return plural(kebab(modelName));
}

function isScalarType(type: string): boolean {
  return [
    "String",
    "Boolean",
    "Int",
    "Float",
    "DateTime",
    "Json",
    "Decimal",
    "BigInt",
    "Bytes",
  ].includes(type);
}

function parseSchema(source: string): { models: IModel[]; enums: IEnum[] } {
  const enums: IEnum[] = [];
  const enumRegex = /enum\s+(\w+)\s*\{([\s\S]*?)\n\}/g;
  let enumMatch: RegExpExecArray | null;

  while ((enumMatch = enumRegex.exec(source)) !== null) {
    const name = enumMatch[1];
    const body = enumMatch[2];
    if (!name || !body) continue;

    const values = body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith("//") && !line.startsWith("@@"))
      .map((line) => line.split(/\s+/)[0])
      .filter((value): value is string => Boolean(value));

    enums.push({ name, values });
  }

  const modelBlocks: { name: string; body: string }[] = [];
  const modelRegex = /model\s+(\w+)\s*\{([\s\S]*?)\n\}/g;
  let modelMatch: RegExpExecArray | null;

  while ((modelMatch = modelRegex.exec(source)) !== null) {
    const name = modelMatch[1];
    const body = modelMatch[2];
    if (name && body) modelBlocks.push({ name, body });
  }

  const modelNames = new Set(modelBlocks.map((model) => model.name));
  const enumNames = new Set(enums.map((item) => item.name));

  const models = modelBlocks.map(({ name, body }) => {
    const fields: IField[] = [];

    for (const rawLine of body.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("//") || line.startsWith("@@")) continue;

      const match = line.match(/^(\w+)\s+([A-Za-z_]\w*)(\[\])?(\?)?(?:\s+(.*))?$/);
      if (!match) continue;

      const [, fieldName, fieldType, listMarker, optionalMarker, attributes = ""] = match;
      if (!fieldName || !fieldType) continue;

      const kind: TFieldKind = modelNames.has(fieldType)
        ? "relation"
        : enumNames.has(fieldType)
          ? "enum"
          : "scalar";

      if (kind === "scalar" && !isScalarType(fieldType)) continue;

      fields.push({
        name: fieldName,
        type: fieldType,
        isList: Boolean(listMarker),
        isOptional: Boolean(optionalMarker),
        hasDefault: attributes.includes("@default"),
        isId: attributes.includes("@id"),
        isUpdatedAt: attributes.includes("@updatedAt"),
        kind,
        attributes,
      });
    }

    return { name, fields };
  });

  return { models, enums };
}

function internalSnapshot(model: IModel, field: IField): boolean {
  return model.name === "OrderItem" && ["unitCostSnapshot", "listPriceSnapshot", "netSalesSnapshot"].includes(field.name);
}

function responseFields(model: IModel): IField[] {
  return model.fields.filter(
    (field) =>
      field.kind !== "relation" &&
      !internalSnapshot(model, field) &&
      !field.isList &&
      !(passwordModels.has(model.name) && field.name === "passwordHash"),
  );
}

function selectFields(model: IModel): IField[] {
  return responseFields(model);
}

function stringFields(model: IModel): IField[] {
  return responseFields(model).filter(
    (field) => field.type === "String" && field.name !== "passwordHash",
  );
}

function sortableFields(model: IModel): IField[] {
  return responseFields(model).filter(
    (field) =>
      field.type !== "Json" &&
      field.type !== "Bytes" &&
      field.type !== "passwordHash",
  );
}

function createFields(model: IModel): IField[] {
  return model.fields.filter((field) => {
    if (field.kind === "relation" || field.isList || internalSnapshot(model, field)) return false;
    if (field.name === "createdAt" || field.name === "updatedAt") return false;
    if (field.name === "id" && field.hasDefault) return false;
    return true;
  });
}

function updateFields(model: IModel): IField[] {
  return createFields(model).filter((field) => field.name !== "id");
}

// Lifecycle fields are written only by dedicated services, never by the
// generated PATCH endpoint. Order status changes go through the audited
// POST /orders/:id/status action (G2); paymentStatus is owned by the payment
// flow and timestamps are derived from the transition that caused them.
const updateLockedFields: Record<string, string[]> = {
  Order: [
    "status",
    "paymentStatus",
    "placedAt",
    "confirmedAt",
    "preparedAt",
    "shippedAt",
    "deliveredAt",
    "canceledAt",
    "cancelReason",
    "originalShippingTotal",
    "couponDiscount",
    "onlinePaymentProductDiscount",
    "onlinePaymentShippingDiscount",
    "freeShippingDiscount",
    "taxableSubtotal",
    "totalSavings",
    "pricingConfigVersion",
    "pricingSnapshotAt",
    "incentiveSnapshot",
  ],
  Payment: [
    "status",
    "confirmedAt",
    "confirmedByEmployeeId",
    "rejectionReason",
  ],
  Shipment: [
    "shipmentNumber",
    "orderId",
    "status",
    "codAmount",
    "codCollected",
    "codSettledAt",
    "codSettlementReference",
    "shippedAt",
    "deliveredAt",
  ],
  Invoice: [
    "invoiceNumber",
    "orderId",
    "status",
    "issuedAt",
    "issuedByEmployeeId",
    "sellerName",
    "sellerTaxNumber",
    "customerName",
    "customerPhone",
    "customerEmail",
    "addressSnapshot",
    "subtotal",
    "discountTotal",
    "shippingTotal",
    "taxTotal",
    "grandTotal",
    "taxRateSnapshot",
    "voidedAt",
    "voidReason",
  ],
};

function allowedUpdateFields(model: IModel): IField[] {
  const locked = new Set(updateLockedFields[model.name] ?? []);
  return updateFields(model).filter((field) => !locked.has(field.name));
}

function defaultSortField(model: IModel): string {
  const fields = sortableFields(model);
  if (fields.some((field) => field.name === "createdAt")) return "createdAt";
  if (fields.some((field) => field.name === "id")) return "id";
  return fields[0]?.name ?? "id";
}

function zodType(field: IField, model: IModel, mode: "create" | "update"): string {
  if (passwordModels.has(model.name) && field.name === "passwordHash") {
    const required = mode === "create" && model.name === "Employee";
    return required
      ? 'z.string("password is required").min(8, "password must be at least 8 characters").max(128, "password must not exceed 128 characters")'
      : 'z.string().min(8, "password must be at least 8 characters").max(128, "password must not exceed 128 characters").optional()';
  }

  let base: string;

  if (field.kind === "enum") {
    base = `z.enum([${field.type === "ELanguage" ? '"AR", "EN"' : ""}])`;
  } else {
    switch (field.type) {
      case "String":
        base = "z.string().trim()";
        if (field.name.toLowerCase().includes("email")) {
          base += ".email(\"must be a valid email address\").toLowerCase()";
        } else if (field.name.toLowerCase().includes("slug")) {
          base +=
            '.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase letters, numbers and hyphens only")';
        } else if (cloudinaryUrlFields.has(`${model.name}.${field.name}`)) {
          // Image URLs must be Cloudinary delivery URLs (section 6 of the
          // storefront tasks) so next/image can transform them. Replaces the
          // base entirely - the schema is a full zod object, not a chain step.
          base = "cloudinaryUrlSchemaOptional";
        } else if (field.name.toLowerCase().endsWith("url")) {
          base += '.url("must be a valid URL")';
        } else {
          base += '.min(1, "must not be empty")';
        }
        break;
      case "Boolean":
        base = "z.boolean()";
        break;
      case "Int":
        base = "z.coerce.number().int()";
        break;
      case "Float":
        base = "z.coerce.number()";
        break;
      case "Decimal":
        base =
          'z.union([z.string().trim().regex(/^-?\\d+(?:\\.\\d+)?$/, "must be a decimal number"), z.number().finite()])';
        break;
      case "BigInt":
        base = 'z.union([z.string().trim().regex(/^\\d+$/, "must be an integer"), z.number().int()])';
        break;
      case "DateTime":
        base = "z.coerce.date()";
        break;
      case "Json":
        base = "z.unknown()";
        break;
      case "Bytes":
        base = "z.instanceof(Uint8Array)";
        break;
      default:
        base = "z.unknown()";
    }
  }

  const required = !field.isOptional && !field.hasDefault;

  if (mode === "update" || !required) {
    return field.isOptional ? `${base}.optional().nullable()` : `${base}.optional()`;
  }

  return base;
}

function zodEnumValues(enumValues: string[]): string {
  return enumValues.map((value) => JSON.stringify(value)).join(", ");
}

function generateModelRefinements(model: IModel): string {
  if (model.name === "ProductPackage") {
    return `
const decimalToNumber = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (typeof value === "object" && value !== null && "toString" in value) {
    const parsed = Number((value as { toString: () => string }).toString());
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

export const refineProductPackageValues = <T extends {
  sellingPrice?: unknown;
  sizeValue?: unknown;
  compareAtPrice?: unknown;
}>(value: T, ctx: z.RefinementCtx): void => {
  const sellingPrice = decimalToNumber(value.sellingPrice);
  const sizeValue = decimalToNumber(value.sizeValue);
  const compareAtPrice = decimalToNumber(value.compareAtPrice);

  if (sellingPrice !== null && sellingPrice < 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["sellingPrice"],
      message: "sellingPrice must be greater than or equal to 0",
    });
  }

  if (sizeValue !== null && sizeValue <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["sizeValue"],
      message: "sizeValue must be greater than 0",
    });
  }

  if (
    compareAtPrice !== null &&
    sellingPrice !== null &&
    compareAtPrice <= sellingPrice
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["compareAtPrice"],
      message: "compareAtPrice must be greater than sellingPrice",
    });
  }
};
`;
  }

  if (model.name === "ShippingTariff") {
    return `
const decimalToNumber = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (typeof value === "object" && value !== null && "toString" in value) {
    const parsed = Number((value as { toString: () => string }).toString());
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

export const refineShippingTariffValues = <T extends {
  baseCost?: unknown;
  etaMinDays?: unknown;
  etaMaxDays?: unknown;
}>(value: T, ctx: z.RefinementCtx): void => {
  const baseCost = decimalToNumber(value.baseCost);
  const etaMinDays = decimalToNumber(value.etaMinDays);
  const etaMaxDays = decimalToNumber(value.etaMaxDays);

  if (baseCost !== null && baseCost < 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["baseCost"],
      message: "baseCost must be greater than or equal to 0",
    });
  }

  if (
    etaMinDays !== null &&
    etaMaxDays !== null &&
    etaMaxDays < etaMinDays
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["etaMaxDays"],
      message: "etaMaxDays must be greater than or equal to etaMinDays",
    });
  }
};
`;
  }

  return "";
}

function generateValidation(model: IModel, enums: IEnum[]): string {
  const enumMap = new Map(enums.map((item) => [item.name, item.values]));
  const createParts = createFields(model).map((field) => {
    const fieldName = field.name === "passwordHash" ? "password" : field.name;
    let fieldType = zodType(field, model, "create");
    if (field.kind === "enum") {
      const values = enumMap.get(field.type) ?? [];
      const required = !field.isOptional && !field.hasDefault;
      const enumBase = `z.enum([${zodEnumValues(values)}])`;
      fieldType = required ? enumBase : field.isOptional ? `${enumBase}.optional().nullable()` : `${enumBase}.optional()`;
    }
    return `  ${fieldName}: ${fieldType},`;
  });

  const updateParts = allowedUpdateFields(model).map((field) => {
    const fieldName = field.name === "passwordHash" ? "password" : field.name;
    let fieldType = zodType(field, model, "update");
    if (field.kind === "enum") {
      const values = enumMap.get(field.type) ?? [];
      const enumBase = `z.enum([${zodEnumValues(values)}])`;
      fieldType = field.isOptional ? `${enumBase}.optional().nullable()` : `${enumBase}.optional()`;
    }
    return `  ${fieldName}: ${fieldType},`;
  });

  const sortFields = sortableFields(model);
  const sortValues = sortFields.map((field) => JSON.stringify(field.name)).join(", ");
  const sortDefault = JSON.stringify(defaultSortField(model));
  const hasCreatedAt = sortFields.some((field) => field.name === "createdAt");
  const sortOrderDefault = hasCreatedAt ? '"desc"' : '"asc"';
  const filters = getModuleFilters(model);
  const filterParts = filters.flatMap((filter) => {
    if (filter.kind === "boolean") {
      return [
        `  ${filter.name}: z.enum(["true", "false"]).transform((value) => value === "true").optional(),`,
      ];
    }
    if (filter.kind === "enum") {
      const values = enumMap.get(filter.enumType ?? "") ?? [];
      return [
        `  ${filter.name}: z.enum([${zodEnumValues(values)}]).optional(),`,
      ];
    }
    if (filter.kind === "dateRange") {
      const names = dateRangeNames(filter.name);
      return [
        `  ${names.from}: z.iso.datetime({ offset: true }).optional(),`,
        `  ${names.to}: z.iso.datetime({ offset: true }).optional(),`,
      ];
    }
    return [`  ${filter.name}: z.string().trim().min(1).optional(),`];
  });
  const dateRangeFilters = filters.filter((filter) => filter.kind === "dateRange");
  const dateRangeRefinements = dateRangeFilters.map((filter) => {
    const names = dateRangeNames(filter.name);
    return `  if (
    value.${names.from} &&
    value.${names.to} &&
    new Date(value.${names.from}) > new Date(value.${names.to})
  ) {
    ctx.addIssue({
      code: "custom",
      message: "${names.from} must be before or equal to ${names.to}",
      path: ["${names.from}"],
    });
  }`;
  });
  const listRefinement =
    dateRangeRefinements.length > 0
      ? `.superRefine((value, ctx) => {\n${dateRangeRefinements.join("\n")}\n})`
      : "";

  const modelName = model.name;
  const baseName = modelName;
  const refinements = generateModelRefinements(model);
  const createSchemaExpr =
    modelName === "ProductPackage"
      ? `create${baseName}BaseSchema.superRefine(refineProductPackageValues)`
      : modelName === "ShippingTariff"
        ? `create${baseName}BaseSchema.superRefine(refineShippingTariffValues)`
        : `create${baseName}BaseSchema`;
  const updateStrict =
    modelName === "Order" ||
    modelName === "Payment" ||
    modelName === "Shipment" ||
    modelName === "Invoice"
      ? ".strict()"
      : "";
  const baseExports =
    modelName === "ProductPackage" || modelName === "ShippingTariff"
      ? `export const create${baseName}BaseSchema = z.object({
${createParts.join("\n")}
});

export const update${baseName}BaseSchema = z.object({
${updateParts.join("\n")}
});
${refinements}
export const create${baseName}Schema = ${createSchemaExpr};

export const update${baseName}Schema = update${baseName}BaseSchema;`
      : `export const create${baseName}Schema = z.object({
${createParts.join("\n")}
});

export const update${baseName}Schema = z.object({
${updateParts.join("\n")}
})${updateStrict};`;

  return `import { z } from "zod";
import { cloudinaryUrlSchemaOptional } from "../../shared/cloudinary-url.js";

${baseExports}

export const ${lowerFirst(modelName)}IdParamSchema = z.object({
  id: z.string("id is required").trim().min(1, "id is required"),
});

${modelName === "ProductImage" ? `${PRODUCT_IMAGE_REORDER_SCHEMA}\n` : ""}export const list${baseName}QuerySchema = z.object({
  q: z.string().trim().min(1).max(200).optional(),
${filterParts.length > 0 ? `${filterParts.join("\n")}\n` : ""}  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum([${sortValues}]).default(${sortDefault}),
  sortOrder: z.enum(["asc", "desc"]).default(${sortOrderDefault}),
})${listRefinement};

export type ICreate${baseName}Input = z.infer<typeof create${baseName}Schema>;
export type IUpdate${baseName}Input = z.infer<typeof update${baseName}Schema>;
export type I${baseName}IdParam = z.infer<typeof ${lowerFirst(modelName)}IdParamSchema>;
export type IList${baseName}Query = z.infer<typeof list${baseName}QuerySchema>;
${modelName === "ProductImage" ? PRODUCT_IMAGE_REORDER_TYPE : ""}`;
}

function tsType(field: IField, imports: Set<string>): string {
  if (field.kind === "enum") {
    imports.add(field.type);
    return field.type;
  }

  switch (field.type) {
    case "String":
      return "string";
    case "Boolean":
      return "boolean";
    case "Int":
    case "Float":
      return "number";
    case "Decimal":
      imports.add("Prisma");
      return "Prisma.Decimal";
    case "BigInt":
      return "bigint";
    case "DateTime":
      return "Date";
    case "Json":
      imports.add("Prisma");
      return "Prisma.JsonValue";
    case "Bytes":
      return "Uint8Array";
    default:
      return "unknown";
  }
}

function generateTypes(model: IModel): string {
  const imports = new Set<string>();
  const fields = responseFields(model).map((field) => {
    const type = tsType(field, imports);
    return `  ${field.name}: ${type}${field.isOptional ? " | null" : ""};`;
  });

  const prismaImport = imports.size > 0 ? `import type { ${[...imports].join(", ")} } from "@prisma/client";\n` : "";

  return `${prismaImport}export type {
  ICreate${model.name}Input,
  IList${model.name}Query,
  IUpdate${model.name}Input,
} from "./validation.js";

export interface I${model.name}Response {
${fields.join("\n")}
}
`;
}

function generateSelect(model: IModel): string {
  const fields = selectFields(model)
    .map((field) => `  ${field.name}: true,`)
    .join("\n");
  return `const select${model.name} = {\n${fields}\n} as const;`;
}

function generateListWhere(model: IModel): string {
  const fields = stringFields(model).filter(
    (field) => !searchExcludedFields.has(`${model.name}.${field.name}`),
  );
  const filters = getModuleFilters(model);
  const lines: string[] = [];

  for (const filter of filters) {
    if (filter.kind === "boolean") {
      lines.push(`    if (query.${filter.name} !== undefined) {`);
      lines.push(`      where.${filter.name} = query.${filter.name};`);
      lines.push("    }");
    } else if (filter.kind === "dateRange") {
      const names = dateRangeNames(filter.name);
      lines.push(`    if (query.${names.from} || query.${names.to}) {`);
      lines.push(`      const ${filter.name}Filter: Prisma.DateTimeFilter = {};`);
      lines.push(`      if (query.${names.from}) {`);
      lines.push(
        `        ${filter.name}Filter.gte = new Date(query.${names.from});`,
      );
      lines.push("      }");
      lines.push(`      if (query.${names.to}) {`);
      lines.push(
        `        ${filter.name}Filter.lte = new Date(query.${names.to});`,
      );
      lines.push("      }");
      lines.push(`      where.${filter.name} = ${filter.name}Filter;`);
      lines.push("    }");
    } else {
      lines.push(`    if (query.${filter.name}) {`);
      lines.push(`      where.${filter.name} = query.${filter.name};`);
      lines.push("    }");
    }
  }

  if (fields.length > 0) {
    const ors = fields
      .map(
        (field) =>
          `        { ${field.name}: { contains: query.q, mode: "insensitive" } },`,
      )
      .join("\n");
    lines.push("    if (query.q) {");
    lines.push("      where.OR = [");
    lines.push(ors);
    lines.push("      ];");
    lines.push("    }");
  }

  return lines.length > 0 ? `${lines.join("\n")}\n` : "";
}

function generateService(model: IModel): string {
  const modelName = model.name;
  const delegate = lowerFirst(modelName);
  const select = `select${modelName}`;
  const isAppendOnly = appendOnlyModels.has(modelName);
  const isPasswordModel = passwordModels.has(modelName);
  const hasDerivedSearchFields = modelName === "Product";
  const where = generateListWhere(model);
  const defaultSort = JSON.stringify(defaultSortField(model));
  const hasCreatedAt = sortableFields(model).some((field) => field.name === "createdAt");
  const defaultOrder = hasCreatedAt ? '"desc"' : '"asc"';
  const passwordImport = isPasswordModel
    ? 'import { hashPassword } from "../../utils/password.js";\n'
    : "";
  const appendImport = isAppendOnly
    ? 'import { BadRequestError } from "../../shared/errors.js";\n'
    : "";
  const derivedSearchImport = hasDerivedSearchFields
    ? 'import { deriveProductSearchFields } from "../../utils/product-search-fields.js";\n'
    : "";
  // Managed financial settings are reachable only through /merchant-settings,
  // and the audit trail rows that carry their values are hidden from STAFF.
  const isSystemSetting = modelName === "SystemSetting";
  const isAuditLog = modelName === "AuditLog";
  const managedImport = isSystemSetting
    ? 'import {\n  MANAGED_SETTING_ERROR_CODE,\n  MANAGED_SETTING_KEYS,\n  isManagedSettingKey,\n} from "../../shared/managed-settings.js";\n'
    : isAuditLog
      ? 'import { MERCHANT_SETTINGS_AUDIT_MODULE } from "../../shared/managed-settings.js";\n'
      : "";
  const managedKeyAssert = `    if (isManagedSettingKey(KEY)) {
      throw new ConflictError(
        "This setting is managed through /merchant-settings",
        MANAGED_SETTING_ERROR_CODE,
      );
    }
`;
  const serviceErrorImports = [
    ...(modelName === "ShippingTariff" ||
    modelName === "ProductImage" ||
    isSystemSetting
      ? ["ConflictError"]
      : []),
    "NotFoundError",
    ...(modelName === "ProductPackage" || modelName === "ShippingTariff"
      ? ["ValidationError"]
      : []),
  ].join(", ");

  const createBody = hasDerivedSearchFields
    ? `    const created = await prisma.${delegate}.create({
      data: {
        ...dto,
        ...deriveProductSearchFields(dto),
      } as Prisma.${modelName}UncheckedCreateInput,
      select: ${select},
    });`
    : modelName === "ProductPackage"
    ? `    const created = await prisma.${delegate}.create({
      data: dto as Prisma.${modelName}UncheckedCreateInput,
      select: ${select},
    });`
    : modelName === "ShippingTariff"
    ? `    await this.assertNoDuplicateTariff(dto);
    const created = await prisma.${delegate}.create({
      data: dto as Prisma.${modelName}UncheckedCreateInput,
      select: ${select},
    });`
    : isSystemSetting
    ? `${managedKeyAssert.replace("KEY", "dto.key")}    const created = await prisma.${delegate}.create({
      data: dto as Prisma.${modelName}UncheckedCreateInput,
      select: ${select},
    });`
    : isPasswordModel
    ? `    const { password, ...rest } = dto;
    const data = { ...rest } as Prisma.${modelName}UncheckedCreateInput;
    if (password) {
      data.passwordHash = await hashPassword(password);
    }
    const created = await prisma.${delegate}.create({
      data,
      select: ${select},
    });`
    : `    const created = await prisma.${delegate}.create({
      data: dto as Prisma.${modelName}UncheckedCreateInput,
      select: ${select},
    });`;

  const updateBody = hasDerivedSearchFields
    ? `    const existing = await prisma.${delegate}.findUnique({
      where: { id },
      select: {
        nameAr: true,
        nameEn: true,
        brand: true,
        searchKeywords: true,
      },
    });
    if (!existing) {
      throw new NotFoundError("${modelName} not found", "${modelName.toUpperCase()}_NOT_FOUND");
    }
    const updated = await prisma.${delegate}.update({
      where: { id },
      data: {
        ...dto,
        ...deriveProductSearchFields({ ...existing, ...dto }),
      } as Prisma.${modelName}UncheckedUpdateInput,
      select: ${select},
    });
    return updated as unknown as I${modelName}Response;`
    : modelName === "ProductPackage"
    ? `    const existing = await prisma.${delegate}.findUnique({
      where: { id },
      select: ${select},
    });
    if (!existing) {
      throw new NotFoundError("${modelName} not found", "${modelName.toUpperCase()}_NOT_FOUND");
    }

    const merged = { ...existing, ...dto } as IUpdate${modelName}Input;
    const validation = update${modelName}BaseSchema.superRefine((value, ctx) => {
      refineProductPackageValues(merged, ctx);
    }).safeParse(dto);
    if (!validation.success) {
      throw new ValidationError("Validation failed", "VALIDATION_ERROR", validation.error.flatten());
    }

    const updated = await prisma.${delegate}.update({
      where: { id },
      data: dto as Prisma.${modelName}UncheckedUpdateInput,
      select: ${select},
    });
    return updated as unknown as I${modelName}Response;`
    : modelName === "ShippingTariff"
    ? `    const existing = await prisma.${delegate}.findUnique({
      where: { id },
      select: ${select},
    });
    if (!existing) {
      throw new NotFoundError("${modelName} not found", "${modelName.toUpperCase()}_NOT_FOUND");
    }

    const merged = { ...existing, ...dto } as IUpdate${modelName}Input;
    const validation = update${modelName}BaseSchema.superRefine((value, ctx) => {
      refineShippingTariffValues(merged, ctx);
    }).safeParse(dto);
    if (!validation.success) {
      throw new ValidationError("Validation failed", "VALIDATION_ERROR", validation.error.flatten());
    }

    await this.assertNoDuplicateTariff(merged, id);

    const updated = await prisma.${delegate}.update({
      where: { id },
      data: dto as Prisma.${modelName}UncheckedUpdateInput,
      select: ${select},
    });
    return updated as unknown as I${modelName}Response;`
    : isAppendOnly
      ? `    throw new BadRequestError("${modelName} is append-only", "APPEND_ONLY");`
      : isSystemSetting
        ? `    if (dto.key !== undefined) {
${indent(managedKeyAssert.replace("KEY", "dto.key"))}    }
    const current = await prisma.${delegate}.findUnique({
      where: { id },
      select: { key: true },
    });
    if (current) {
${indent(managedKeyAssert.replace("KEY", "current.key"))}    }
    const updated = await prisma.${delegate}.update({
      where: { id },
      data: dto as Prisma.${modelName}UncheckedUpdateInput,
      select: ${select},
    });
    return updated as unknown as I${modelName}Response;`
      : isPasswordModel
        ? `    const { password, ...rest } = dto;
    const data = { ...rest } as Prisma.${modelName}UncheckedUpdateInput;
    if (password) {
      data.passwordHash = await hashPassword(password);
    }
    const updated = await prisma.${delegate}.update({
      where: { id },
      data,
      select: ${select},
    });
    return updated as unknown as I${modelName}Response;`
        : `    const updated = await prisma.${delegate}.update({
      where: { id },
      data: dto as Prisma.${modelName}UncheckedUpdateInput,
      select: ${select},
    });
    return updated as unknown as I${modelName}Response;`;

  const removeBody = isAppendOnly
    ? `    throw new BadRequestError("${modelName} is append-only", "APPEND_ONLY");`
    : isSystemSetting
      ? `    const current = await prisma.${delegate}.findUnique({
      where: { id },
      select: { key: true },
    });
    if (current) {
${indent(managedKeyAssert.replace("KEY", "current.key"))}    }
    await prisma.${delegate}.delete({ where: { id } });`
      : `    await prisma.${delegate}.delete({ where: { id } });`;

  const validationImport =
    modelName === "ProductPackage" || modelName === "ShippingTariff"
      ? `import {
  refine${modelName}Values,
  update${modelName}BaseSchema,
} from "./validation.js";
`
      : "";
  const extraHelpers =
    modelName === "ShippingTariff"
      ? `
  private normalizeTariffValue(value: string | null | undefined): string | null {
    if (value === null || value === undefined) return null;
    const trimmed = value.trim().replace(/\\s+/g, " ").toLowerCase();
    return trimmed.length === 0 ? null : trimmed;
  }

  private async assertNoDuplicateTariff(
    dto: {
      carrierId?: string | undefined;
      governorate?: string | undefined;
      city?: string | null | undefined;
    },
    excludeId?: string,
  ): Promise<void> {
    const normalizedGovernorate = this.normalizeTariffValue(dto.governorate);
    const normalizedCity = this.normalizeTariffValue(dto.city);
    if (!dto.carrierId || !normalizedGovernorate) return;

    const candidates = await prisma.shippingTariff.findMany({
      where: {
        carrierId: dto.carrierId,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true, governorate: true, city: true },
    });

    const duplicate = candidates.some((item) => {
      const governorate = this.normalizeTariffValue(item.governorate);
      const city = this.normalizeTariffValue(item.city);
      return governorate === normalizedGovernorate && city === normalizedCity;
    });

    // NOTE: this is a service-level precheck; concurrent requests can still race
    // without a DB uniqueness guarantee. Do not claim atomic uniqueness here.
    if (duplicate) {
      throw new ConflictError(
        "Shipping tariff already exists for carrier/governorate/city",
        "SHIPPING_TARIFF_DUPLICATE",
      );
    }
  }
`
      : "";
  const productImageHelpers =
    modelName === "ProductImage"
      ? `
  private isRetryablePrimaryConflict(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2002" || error.code === "P2034")
    );
  }

  async setPrimary(
    id: string,
    actorEmployeeId: string,
  ): Promise<IProductImageResponse> {
    const maxAttempts = 3;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        return await prisma.$transaction(
          async (tx) => {
            const target = await tx.productImage.findUnique({
              where: { id },
              select: selectProductImage,
            });
            if (!target) {
              throw new NotFoundError(
                "ProductImage not found",
                "PRODUCTIMAGE_NOT_FOUND",
              );
            }

            if (target.isPrimary) {
              return target as unknown as IProductImageResponse;
            }

            const currentPrimary = await tx.productImage.findFirst({
              where: { productId: target.productId, isPrimary: true },
              select: { id: true },
            });

            if (currentPrimary) {
              await tx.productImage.update({
                where: { id: currentPrimary.id },
                data: { isPrimary: false },
                select: { id: true },
              });
            }

            const updated = await tx.productImage.update({
              where: { id },
              data: { isPrimary: true },
              select: selectProductImage,
            });

            await tx.auditLog.create({
              data: {
                actorEmployeeId,
                action: "PRODUCT_IMAGE_SET_PRIMARY",
                module: "productImage",
                entityType: "ProductImage",
                entityId: target.id,
                result: "SUCCESS",
                oldValues: {
                  productId: target.productId,
                  primaryImageId: currentPrimary?.id ?? null,
                },
                newValues: {
                  productId: target.productId,
                  primaryImageId: target.id,
                },
              },
            });

            return updated as unknown as IProductImageResponse;
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        );
      } catch (error) {
        if (!this.isRetryablePrimaryConflict(error)) {
          throw error;
        }
        if (attempt === maxAttempts - 1) {
          throw new ConflictError(
            "Product image primary change conflicted with another request",
            "PRODUCT_IMAGE_PRIMARY_CONFLICT",
          );
        }
      }
    }

    throw new ConflictError(
      "Product image primary change conflicted with another request",
      "PRODUCT_IMAGE_PRIMARY_CONFLICT",
    );
  }

  private isRetryableReorderConflict(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2002" || error.code === "P2034")
    );
  }

  async reorder(
    imageIdA: string,
    imageIdB: string,
    actorEmployeeId: string,
  ): Promise<IProductImageResponse[]> {
    if (imageIdA === imageIdB) {
      throw new ConflictError("Image ids must be different", "PRODUCT_IMAGE_REORDER_INVALID");
    }
    const maxAttempts = 3;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        return await prisma.$transaction(async (tx) => {
          const images = await tx.productImage.findMany({
            where: { id: { in: [imageIdA, imageIdB] } },
            select: selectProductImage,
          });
          if (images.length !== 2) {
            throw new NotFoundError("ProductImage not found", "PRODUCTIMAGE_NOT_FOUND");
          }
          const a = images.find((img) => img.id === imageIdA);
          const b = images.find((img) => img.id === imageIdB);
          if (!a || !b) {
            throw new NotFoundError("ProductImage not found", "PRODUCTIMAGE_NOT_FOUND");
          }
          if (a.productId !== b.productId) {
            throw new ConflictError(
              "Images must belong to the same product",
              "PRODUCT_IMAGE_REORDER_PRODUCT_MISMATCH",
            );
          }
          if (a.sortOrder === b.sortOrder) {
            const siblings = await tx.productImage.findMany({
              where: { productId: a.productId },
              select: { id: true },
              orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }],
            });
            const order = siblings.map((sibling) => sibling.id);
            const indexA = order.indexOf(a.id);
            const indexB = order.indexOf(b.id);
            const idAtA = order[indexA];
            const idAtB = order[indexB];
            if (indexA < 0 || indexB < 0 || idAtA === undefined || idAtB === undefined) {
              throw new NotFoundError("ProductImage not found", "PRODUCTIMAGE_NOT_FOUND");
            }
            order[indexA] = idAtB;
            order[indexB] = idAtA;
            const nextOrder = new Map(order.map((id, index) => [id, index]));
            const tempBase = -(order.length + 1);
            for (const sibling of siblings) {
              await tx.productImage.update({
                where: { id: sibling.id },
                data: { sortOrder: tempBase - (nextOrder.get(sibling.id) ?? 0) },
                select: { id: true },
              });
            }
            for (const sibling of siblings) {
              await tx.productImage.update({
                where: { id: sibling.id },
                data: { sortOrder: nextOrder.get(sibling.id) ?? 0 },
                select: { id: true },
              });
            }
            await tx.auditLog.create({
              data: {
                actorEmployeeId,
                action: "PRODUCT_IMAGE_REORDER",
                module: "productImage",
                entityType: "ProductImage",
                entityId: a.productId,
                result: "SUCCESS",
                oldValues: { imageIdA: a.id, sortOrderA: a.sortOrder, imageIdB: b.id, sortOrderB: b.sortOrder, renumbered: true },
                newValues: { imageIdA: a.id, sortOrderA: nextOrder.get(a.id) ?? 0, imageIdB: b.id, sortOrderB: nextOrder.get(b.id) ?? 0, renumbered: true },
              },
            });
            const updatedA = await tx.productImage.findUniqueOrThrow({ where: { id: a.id }, select: selectProductImage });
            const updatedB = await tx.productImage.findUniqueOrThrow({ where: { id: b.id }, select: selectProductImage });
            return [updatedA, updatedB] as unknown as IProductImageResponse[];
          }
          const temp = Math.min(a.sortOrder, b.sortOrder) - 1;
          await tx.productImage.update({ where: { id: a.id }, data: { sortOrder: temp }, select: { id: true } });
          await tx.productImage.update({ where: { id: b.id }, data: { sortOrder: a.sortOrder }, select: { id: true } });
          const updatedA = await tx.productImage.update({
            where: { id: a.id },
            data: { sortOrder: b.sortOrder },
            select: selectProductImage,
          });
          await tx.auditLog.create({
            data: {
              actorEmployeeId,
              action: "PRODUCT_IMAGE_REORDER",
              module: "productImage",
              entityType: "ProductImage",
              entityId: a.productId,
              result: "SUCCESS",
              oldValues: { imageIdA: a.id, sortOrderA: a.sortOrder, imageIdB: b.id, sortOrderB: b.sortOrder },
              newValues: { imageIdA: a.id, sortOrderA: b.sortOrder, imageIdB: b.id, sortOrderB: a.sortOrder },
            },
          });
          const updatedB = await tx.productImage.findUniqueOrThrow({ where: { id: b.id }, select: selectProductImage });
          return [updatedA, updatedB] as unknown as IProductImageResponse[];
        });
      } catch (error) {
        if (!this.isRetryableReorderConflict(error)) throw error;
        if (attempt === maxAttempts - 1) {
          throw new ConflictError("Product image reorder conflicted with another request", "PRODUCT_IMAGE_REORDER_CONFLICT");
        }
      }
    }
    throw new ConflictError("Product image reorder conflicted with another request", "PRODUCT_IMAGE_REORDER_CONFLICT");
  }
`
      : "";

  const listWhereGuard = isSystemSetting
    ? "    where.key = { notIn: [...MANAGED_SETTING_KEYS] };\n"
    : isAuditLog
      ? "    if (!canViewManagedSettingsAudit(viewerRole)) {\n      where.module = { not: MERCHANT_SETTINGS_AUDIT_MODULE };\n    }\n"
      : "";
  const viewerParam = isAuditLog ? ", viewerRole?: EEmployeeRole" : "";
  const viewerHelper = isAuditLog
    ? `
function canViewManagedSettingsAudit(role: EEmployeeRole | undefined): boolean {
  return role === EEmployeeRole.OWNER || role === EEmployeeRole.ADMIN;
}
`
    : "";
  const getByIdGuard = isSystemSetting
    ? `
    if (isManagedSettingKey(item.key)) {
      throw new ConflictError(
        "This setting is managed through /merchant-settings",
        MANAGED_SETTING_ERROR_CODE,
      );
    }
`
    : isAuditLog
      ? `
    if (
      item.module === MERCHANT_SETTINGS_AUDIT_MODULE &&
      !canViewManagedSettingsAudit(viewerRole)
    ) {
      throw new NotFoundError("AuditLog not found", "AUDITLOG_NOT_FOUND");
    }
`
      : "";
  const prismaImport = isAuditLog
    ? 'import { EEmployeeRole, Prisma } from "@prisma/client";'
    : 'import { Prisma } from "@prisma/client";';

  return `${prismaImport}
import { prisma } from "../../config/prisma.js";
import { ${serviceErrorImports} } from "../../shared/errors.js";
import { resolvePagination, toPaginatedResult } from "../../shared/pagination.js";
${managedImport}${passwordImport}${appendImport}${derivedSearchImport}${validationImport}import type {
  ICreate${modelName}Input,
  I${modelName}Response,
  IList${modelName}Query,
  IUpdate${modelName}Input,
} from "./types.js";

${generateSelect(model)}
${viewerHelper}
export class ${modelName}Service {${extraHelpers}${productImageHelpers}
  async create(dto: ICreate${modelName}Input): Promise<I${modelName}Response> {
${createBody}
    return created as unknown as I${modelName}Response;
  }

  async list(query: IList${modelName}Query = {} as IList${modelName}Query${viewerParam}) {
    const where: Prisma.${modelName}WhereInput = {};
${where}${listWhereGuard}
    const pagination = resolvePagination(query.page, query.limit);
    const sortBy = query.sortBy ?? ${defaultSort};
    const sortOrder = query.sortOrder ?? ${defaultOrder};

    const [items, total] = await prisma.$transaction([
      prisma.${delegate}.findMany({
        where,
        select: ${select},
        orderBy: { [sortBy]: sortOrder } as Prisma.${modelName}OrderByWithRelationInput,
        skip: pagination.skip,
        take: pagination.take,
      }),
      prisma.${delegate}.count({ where }),
    ]);

    return toPaginatedResult(
      items as unknown as I${modelName}Response[],
      total,
      pagination.page,
      pagination.limit,
    );
  }

  async getById(id: string${viewerParam}): Promise<I${modelName}Response> {
    const item = await prisma.${delegate}.findUnique({
      where: { id },
      select: ${select},
    });

    if (!item) {
      throw new NotFoundError("${modelName} not found", "${modelName.toUpperCase()}_NOT_FOUND");
    }
${getByIdGuard}
    return item as unknown as I${modelName}Response;
  }

  async update(id: string, dto: IUpdate${modelName}Input): Promise<I${modelName}Response> {
${updateBody}
  }

  async remove(id: string): Promise<void> {
${removeBody}
  }
}
`;
}

function generateController(model: IModel): string {
  const modelName = model.name;
  const service = `${modelName}Service`;
  const controller = `${modelName}Controller`;
  const authRequestImport =
    modelName === "ProductImage" || modelName === "AuditLog"
      ? 'import type { IAuthRequest } from "../../middlewares/auth.middleware.js";\n'
      : "";
  const viewerRoleExpr = "(req as IAuthRequest).employee?.role";
  const getByIdViewerArg = modelName === "AuditLog" ? `, ${viewerRoleExpr}` : "";
  const listViewerArg =
    modelName === "AuditLog" ? `        ${viewerRoleExpr},\n` : "";
  const setPrimaryMethod =
    modelName === "ProductImage"
      ? `
  setPrimary = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      const result = await this.service.setPrimary(id, req.employee!.id);
      return ApiResponse.ok(
        res,
        "ProductImage primary status updated successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  reorder = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.reorder(
        req.body.imageIdA,
        req.body.imageIdB,
        req.employee!.id,
      );
      return ApiResponse.ok(res, "ProductImage order updated successfully", result);
    } catch (error) {
      next(error);
    }
  };
`
      : "";

  return `import type { NextFunction, Request, Response } from "express";
${authRequestImport}import { ApiResponse } from "../../shared/response.js";
import { ${service} } from "./service.js";
import type { IList${modelName}Query } from "./types.js";

export class ${controller} {
  private readonly service: ${service};

  constructor() {
    this.service = new ${service}();
  }

  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.create(req.body);
      return ApiResponse.created(res, "${modelName} created successfully", result);
    } catch (error) {
      next(error);
    }
  };

  list = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.list(
        req.query as unknown as IList${modelName}Query,
${listViewerArg}      );
      return ApiResponse.paginated(
        res,
        "${modelName} records fetched successfully",
        result.items,
        result.meta,
      );
    } catch (error) {
      next(error);
    }
  };

  getById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      const result = await this.service.getById(id${getByIdViewerArg});
      return ApiResponse.ok(res, "${modelName} fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  update = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      const result = await this.service.update(id, req.body);
      return ApiResponse.ok(res, "${modelName} updated successfully", result);
    } catch (error) {
      next(error);
    }
  };

  remove = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      await this.service.remove(id);
      return ApiResponse.ok(res, "${modelName} deleted successfully");
    } catch (error) {
      next(error);
    }
  };
${setPrimaryMethod}}
`;
}

function generateRouter(model: IModel): string {
  const modelName = model.name;
  const controller = `${modelName}Controller`;
  const lower = lowerFirst(modelName);
  const publicRead = publicReadModels.has(modelName);
  const appendOnly = appendOnlyModels.has(modelName);
  const authImport =
    'import { authenticate } from "../../middlewares/auth.middleware.js";\n';
  const readAuth = publicRead
    ? ""
    : restrictedReadModels.has(modelName)
      ? "authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN), "
      : "authenticate, ";
  const writeAuth =
    "authenticate, authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN), ";
  const setPrimaryRoute =
    modelName === "ProductImage"
      ? `router.post(
  "/:id/set-primary",
  ${writeAuth}validateParams(${lower}IdParamSchema),
  controller.setPrimary,
);
router.post(
  "/reorder",
  ${writeAuth}validateBody(reorderProductImagesSchema),
  controller.reorder,
);
`
      : "";
  const reorderImport =
    modelName === "ProductImage" ? "  reorderProductImagesSchema,\n" : "";
  const noCreate = noCreateModels.has(modelName);
  const noDelete = noDeleteModels.has(modelName);
  const createRoute = noCreate
    ? ""
    : `router.post(
  "/",
  ${writeAuth}validateBody(create${modelName}Schema),
  controller.create,
);
`;
  const itemWriteRoutes = appendOnly
    ? ""
    : `router.patch(
  "/:id",
  ${writeAuth}validateParams(${lower}IdParamSchema),
  validateBody(update${modelName}Schema),
  controller.update,
);
${noDelete ? "" : `router.delete(
  "/:id",
  ${writeAuth}validateParams(${lower}IdParamSchema),
  controller.remove,
);
`}`;

  return `import { Router } from "express";
import { EEmployeeRole } from "@prisma/client";
${authImport}import { authorize } from "../../middlewares/role.middleware.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../middlewares/validate.middleware.js";
import { ${controller} } from "./controller.js";
import {
  create${modelName}Schema,
  list${modelName}QuerySchema,
  ${lower}IdParamSchema,
${reorderImport}  update${modelName}Schema,
} from "./validation.js";

const router = Router();
const controller = new ${controller}();

router.get(
  "/",
  ${readAuth}validateQuery(list${modelName}QuerySchema),
  controller.list,
);
router.get(
  "/:id",
  ${readAuth}validateParams(${lower}IdParamSchema),
  controller.getById,
);

${createRoute}${setPrimaryRoute}${itemWriteRoutes}
export default router;
`;
}

interface IModuleFieldMetadata {
  name: string;
  type: string;
  kind: "scalar" | "enum";
  isOptional: boolean;
  hasDefault: boolean;
  isId: boolean;
  isArray?: boolean;
  isPassword?: boolean;
  enumValues?: string[];
}

interface IModuleFilterMetadata {
  name: string;
  kind: TModuleFilterKind;
  enumValues?: string[];
  fromName?: string;
  toName?: string;
}

function filterMetadata(
  filter: IModuleFilter,
  enumMap: Map<string, string[]>,
): IModuleFilterMetadata {
  if (filter.kind === "enum") {
    return {
      name: filter.name,
      kind: "enum",
      enumValues: enumMap.get(filter.enumType ?? "") ?? [],
    };
  }
  if (filter.kind === "dateRange") {
    const names = dateRangeNames(filter.name);
    return {
      name: filter.name,
      kind: "dateRange",
      fromName: names.from,
      toName: names.to,
    };
  }
  return { name: filter.name, kind: filter.kind };
}

interface IModuleMetadata {
  modelName: string;
  folder: string;
  route: string;
  tag: string;
  description: string;
  publicRead: boolean;
  appendOnly: boolean;
  passwordModel: boolean;
  defaultSort: string;
  sortFields: string[];
  listFilters: IModuleFilterMetadata[];
  responseFields: IModuleFieldMetadata[];
  createFields: IModuleFieldMetadata[];
  updateFields: IModuleFieldMetadata[];
}

function metadataField(
  field: IField,
  model: IModel,
  enumMap: Map<string, string[]>,
): IModuleFieldMetadata {
  const isPassword =
    passwordModels.has(model.name) && field.name === "passwordHash";
  const metadata: IModuleFieldMetadata = {
    name: isPassword ? "password" : field.name,
    type: isPassword ? "String" : field.type,
    kind: isPassword ? "scalar" : field.kind === "enum" ? "enum" : "scalar",
    isOptional: isPassword ? model.name === "Customer" : field.isOptional,
    hasDefault: isPassword ? false : field.hasDefault,
    isId: isPassword ? false : field.isId,
  };

  if (isPassword) {
    metadata.isPassword = true;
  } else if (field.kind === "enum") {
    metadata.enumValues = enumMap.get(field.type) ?? [];
  }

  return metadata;
}

function generateModuleMetadata(models: IModel[], enums: IEnum[]): string {
  const enumMap = new Map(enums.map((item) => [item.name, item.values]));
  const categoryIdsField = (
    isOptional: boolean,
  ): IModuleFieldMetadata => ({
    name: "categoryIds",
    type: "String",
    kind: "scalar",
    isOptional,
    hasDefault: false,
    isId: false,
    isArray: true,
  });
  const withProductCategories = (
    fields: IField[],
    isOptional: boolean,
    model: IModel,
  ): IModuleFieldMetadata[] =>
    fields.flatMap((field) => [
      metadataField(field, model, enumMap),
      ...(model.name === "Product" && field.name === "primarySubcategoryId"
        ? [categoryIdsField(isOptional)]
        : []),
    ]);
  const items: IModuleMetadata[] = models
    .filter((model) => !EXCLUDED_MODELS.has(model.name))
    .map((model) => ({
    modelName: model.name,
    folder: lowerFirst(model.name),
    route: modelRoute(model.name),
    tag: modelTags[model.name] ?? "General",
    description: `CRUD operations for ${model.name}.`,
    publicRead: publicReadModels.has(model.name),
    appendOnly: appendOnlyModels.has(model.name),
    passwordModel: passwordModels.has(model.name),
    defaultSort: defaultSortField(model),
    sortFields: sortableFields(model).map((field) => field.name),
    listFilters: getModuleFilters(model).map((filter) =>
      filterMetadata(filter, enumMap),
    ),
    responseFields: withProductCategories(responseFields(model), false, model),
    createFields: withProductCategories(createFields(model), true, model),
    updateFields: withProductCategories(allowedUpdateFields(model), true, model),
  }));

  return `export interface IModuleFieldMetadata {
  name: string;
  type: string;
  kind: "scalar" | "enum";
  isOptional: boolean;
  hasDefault: boolean;
  isId: boolean;
  isArray?: boolean;
  isPassword?: boolean;
  enumValues?: string[];
}

export interface IModuleFilterMetadata {
  name: string;
  kind: "string" | "boolean" | "enum" | "dateRange";
  enumValues?: string[];
  fromName?: string;
  toName?: string;
}

export interface IModuleMetadata {
  modelName: string;
  folder: string;
  route: string;
  tag: string;
  description: string;
  publicRead: boolean;
  appendOnly: boolean;
  passwordModel: boolean;
  defaultSort: string;
  sortFields: string[];
  listFilters: IModuleFilterMetadata[];
  responseFields: IModuleFieldMetadata[];
  createFields: IModuleFieldMetadata[];
  updateFields: IModuleFieldMetadata[];
}

export const moduleMetadata: IModuleMetadata[] = ${JSON.stringify(items, null, 2)};
`;
}

async function main(): Promise<void> {
  const source = await readFile(SCHEMA_PATH, "utf8");
  const { models, enums } = parseSchema(source);

  await mkdir(MODULES_PATH, { recursive: true });
  const existingEntries = await readdir(MODULES_PATH, { withFileTypes: true }).catch(() => []);
  for (const entry of existingEntries) {
    if (
      entry.isDirectory() &&
      !PRESERVED_MODULE_FOLDERS.has(entry.name)
    ) {
      await rm(path.join(MODULES_PATH, entry.name), { recursive: true, force: true });
    }
  }

  const indexLines: string[] = [
    'import { Router } from "express";',
    'import authRouter from "./auth/routes.js";',
    'import productImportRouter from "./productImport/router.js";',
    'import storeRouter from "./store/routes.js";',
    'import reportsRouter from "./reports/routes.js";',
    'import uploadsRouter from "./uploads/routes.js";',
    'import orderActionsRouter from "./orderActions/router.js";',
    'import operationsRouter from "./operations/router.js";',
    'import paymentActionsRouter from "./paymentActions/router.js";',
    'import shipmentActionsRouter from "./shipmentActions/router.js";',
    'import invoiceActionsRouter from "./invoiceActions/router.js";',
    'import adminViewsRouter from "./adminViews/router.js";',
    'import merchantSettingsRouter from "./merchantSettings/router.js";',
    'import shippingPricingRouter from "./shippingPricing/router.js";',
  ];
  const mountLines: string[] = [
    'router.use("/auth", authRouter);',
    'router.use("/products/import", productImportRouter);',
    'router.use("/store", storeRouter);',
    'router.use("/reports", reportsRouter);',
    'router.use("/uploads", uploadsRouter);',
    'router.use("/orders", orderActionsRouter);',
    'router.use("/operations", operationsRouter);',
    'router.use("/payments", paymentActionsRouter);',
    'router.use("/shipments", shipmentActionsRouter);',
    'router.use("/invoices", invoiceActionsRouter);',
    'router.use("/admin-views", adminViewsRouter);',
    'router.use("/merchant-settings", merchantSettingsRouter);',
    'router.use("/shipping-pricing", shippingPricingRouter);',
  ];

  for (const model of models) {
    if (EXCLUDED_MODELS.has(model.name)) continue;
    const folder = lowerFirst(model.name);
    const dir = path.join(MODULES_PATH, folder);
    if (!SPECIALIZED_MODULE_MODELS.has(model.name)) {
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, "validation.ts"), generateValidation(model, enums), "utf8");
      await writeFile(path.join(dir, "types.ts"), generateTypes(model), "utf8");
      await writeFile(path.join(dir, "service.ts"), generateService(model), "utf8");
      await writeFile(path.join(dir, "controller.ts"), generateController(model), "utf8");
      await writeFile(path.join(dir, "router.ts"), generateRouter(model), "utf8");
    }

    indexLines.push(`import ${folder}Router from "./${folder}/router.js";`);
    mountLines.push(`router.use("/${modelRoute(model.name)}", ${folder}Router);`);
  }

  indexLines.push("");
  indexLines.push("const router = Router();");
  indexLines.push("");
  indexLines.push(...mountLines);
  indexLines.push("");
  indexLines.push("export default router;");

  await writeFile(path.join(MODULES_PATH, "index.ts"), `${indexLines.join("\n")}\n`, "utf8");
  await writeFile(
    path.join(MODULES_PATH, "module-metadata.ts"),
    generateModuleMetadata(models, enums),
    "utf8",
  );

  console.log(`Generated ${models.length} modules in ${MODULES_PATH}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
