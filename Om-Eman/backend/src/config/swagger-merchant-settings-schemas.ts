import { MANAGED_SETTING_KEYS } from "../shared/managed-settings.js";

type TOpenApiSchema = Record<string, unknown>;

const ref = (name: string): TOpenApiSchema => ({
  $ref: `#/components/schemas/${name}`,
});

const decimal = {
  type: "string",
  pattern: "^\\d+(\\.\\d{1,4})?$",
  example: "10.0000",
};
const idList = { type: "array", items: { type: "string" }, maxItems: 200 };
const selectorProperties = Object.fromEntries(
  [
    "productIds",
    "productPackageIds",
    "categoryIds",
    "subcategoryIds",
    "excludeProductIds",
    "excludeProductPackageIds",
    "excludeCategoryIds",
    "excludeSubcategoryIds",
  ].map((name) => [name, idList]),
);

const incentive: TOpenApiSchema = {
  type: "object",
  required: ["enabled"],
  additionalProperties: false,
  description:
    "When enabled is true, type and a value greater than 0 are required. " +
    "Disabled incentives may omit or keep any other field.",
  properties: {
    enabled: { type: "boolean" },
    type: { type: "string", enum: ["PERCENTAGE", "FIXED_AMOUNT"] },
    value: { ...decimal, description: "Percentage must not exceed 100." },
    minOrderSubtotal: decimal,
    maxDiscountAmount: decimal,
    startsAt: {
      type: "string",
      format: "date-time",
      description: "UTC instant ending with Z; inclusive. Omit for open-ended.",
    },
    endsAt: {
      type: "string",
      format: "date-time",
      description: "UTC instant ending with Z; exclusive. Omit for open-ended.",
    },
    ...selectorProperties,
  },
};

export const merchantSettingsSchemas: Record<string, TOpenApiSchema> = {
  MerchantSettingState: {
    type: "object",
    required: [
      "key",
      "id",
      "status",
      "enforcement",
      "value",
      "parts",
      "configVersion",
      "updatedAt",
    ],
    properties: {
      key: { type: "string", enum: [...MANAGED_SETTING_KEYS] },
      id: { type: "string", nullable: true },
      status: {
        type: "string",
        enum: ["MISSING", "INVALID", "DISABLED", "OK"],
        description:
          "Derived with the same parsers checkout uses: OK means checkout applies it.",
      },
      enforcement: { type: "string", enum: ["ENFORCED_IN_CHECKOUT"] },
      value: { nullable: true, description: "Stored JSON value." },
      parts: {
        type: "object",
        nullable: true,
        description: "Per-incentive status (ONLINE_PAYMENT_INCENTIVES only).",
        properties: {
          product: { type: "string" },
          shipping: { type: "string" },
        },
      },
      configVersion: {
        type: "string",
        nullable: true,
        description: "Server-generated; never accepted from the client.",
      },
      updatedAt: { type: "string", format: "date-time", nullable: true },
    },
  },
  MerchantSettingWriteResult: {
    type: "object",
    required: ["setting", "changed"],
    properties: {
      setting: ref("MerchantSettingState"),
      changed: {
        type: "boolean",
        description: "false when the canonical value is identical (no audit).",
      },
    },
  },
  MerchantSettingPutRequest: {
    type: "object",
    required: ["value"],
    additionalProperties: false,
    properties: {
      value: {
        description:
          "ONLINE_PAYMENT_INCENTIVES: { product?, shipping? } (at least one). " +
          "FREE_SHIPPING_THRESHOLD: { enabled, amount }. " +
          "PRODUCT_FREE_SHIPPING: { enabled, ...selectors } with at least " +
          "one include selector when enabled. " +
          "ONLINE_PAYMENT_DESTINATIONS: { methods }, writable by OWNER only.",
        oneOf: [
          {
            type: "object",
            additionalProperties: false,
            properties: { product: incentive, shipping: incentive },
          },
          {
            type: "object",
            required: ["enabled"],
            additionalProperties: false,
            properties: { enabled: { type: "boolean" }, amount: decimal },
          },
          {
            type: "object",
            required: ["enabled"],
            additionalProperties: false,
            properties: {
              enabled: { type: "boolean" },
              ...selectorProperties,
            },
          },
          {
            type: "object",
            required: ["methods"],
            additionalProperties: false,
            properties: {
              methods: {
                type: "array", maxItems: 20,
                items: {
                  type: "object",
                  required: ["id", "channel", "label", "destination", "beneficiary", "link", "qr", "enabled"],
                  properties: {
                    id: { type: "string" },
                    channel: { type: "string", enum: ["BANK_TRANSFER", "INSTAPAY", "WALLET", "VODAFONE_CASH"] },
                    label: { type: "string" },
                    destination: { type: "string" },
                    beneficiary: { type: "string", nullable: true },
                    link: { type: "string", nullable: true },
                    qr: { type: "string", nullable: true },
                    enabled: { type: "boolean" },
                  },
                },
              },
            },
          },
        ],
      },
      reason: { type: "string", minLength: 1, maxLength: 1000 },
    },
  },
};
