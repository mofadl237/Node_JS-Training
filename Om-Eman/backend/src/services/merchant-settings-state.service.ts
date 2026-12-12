import type { Prisma } from "@prisma/client";
import { getOnlinePaymentDestinations, onlinePaymentDestinationsSchema } from "../config/online-payment.js";
import type { TManagedSettingKey } from "../shared/managed-settings.js";
import {
  parseOnlinePaymentIncentivesConfig,
  type TIncentiveConfigStatus,
} from "./online-payment-incentives-config.service.js";
import { parseShippingPricingConfig } from "./shipping-pricing-config.service.js";

export type TMerchantSettingStatus = TIncentiveConfigStatus;

// Every managed key is read by the checkout engine today. A key without a
// consumer must never be listed here (it would be DISPLAY_ONLY).
export type TMerchantSettingEnforcement = "ENFORCED_IN_CHECKOUT";

export interface IMerchantSettingParts {
  product: TMerchantSettingStatus;
  shipping: TMerchantSettingStatus;
}

export interface IMerchantSettingState {
  key: TManagedSettingKey;
  id: string | null;
  status: TMerchantSettingStatus;
  enforcement: TMerchantSettingEnforcement;
  value: Prisma.JsonValue | null;
  parts: IMerchantSettingParts | null;
  configVersion: string | null;
  updatedAt: string | null;
}

export interface IMerchantSettingRow {
  id: string;
  key: string;
  value: Prisma.JsonValue;
  updatedAt: Date;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function summarize(
  parts: IMerchantSettingParts,
): TMerchantSettingStatus {
  const statuses = [parts.product, parts.shipping];
  if (statuses.includes("INVALID")) return "INVALID";
  if (statuses.includes("OK")) return "OK";
  if (statuses.includes("DISABLED")) return "DISABLED";
  return "MISSING";
}

function incentivesStatus(value: unknown): {
  status: TMerchantSettingStatus;
  parts: IMerchantSettingParts;
  configVersion: string | null;
} {
  const parsed = parseOnlinePaymentIncentivesConfig(value);
  const parts = {
    product: parsed.product.status,
    shipping: parsed.shipping.status,
  };
  return {
    status: summarize(parts),
    parts,
    configVersion: parsed.configVersion,
  };
}

function thresholdStatus(value: unknown): TMerchantSettingStatus {
  if (isRecord(value) && value.enabled === false) return "DISABLED";
  const parsed = parseShippingPricingConfig({
    threshold: value,
    productFreeShipping: undefined,
  });
  return parsed.thresholdAmount === null ? "INVALID" : "OK";
}

function productFreeShippingStatus(value: unknown): TMerchantSettingStatus {
  if (isRecord(value) && value.enabled === false) return "DISABLED";
  const parsed = parseShippingPricingConfig({
    threshold: undefined,
    productFreeShipping: value,
  });
  return parsed.productFreeShipping === null ? "INVALID" : "OK";
}

// Derives the owner-facing state with the very parsers the checkout engine
// uses, so "OK" here means "the engine will apply it".
export function toMerchantSettingState(
  key: TManagedSettingKey,
  row: IMerchantSettingRow | null,
): IMerchantSettingState {
  const base = {
    key,
    enforcement: "ENFORCED_IN_CHECKOUT" as const,
  };
  if (key === "ONLINE_PAYMENT_DESTINATIONS") {
    const parsed = onlinePaymentDestinationsSchema.safeParse(row?.value);
    const methods = row ? (parsed.success ? parsed.data.methods : []) : getOnlinePaymentDestinations();
    return {
      ...base,
      id: row?.id ?? null,
      status: row && !parsed.success ? "INVALID" : methods.some(({ enabled }) => enabled) ? "OK" : row ? "DISABLED" : "MISSING",
      value: { methods: methods.map((method) => ({ ...method })) },
      parts: null,
      configVersion: row?.updatedAt.toISOString() ?? null,
      updatedAt: row?.updatedAt.toISOString() ?? null,
    };
  }
  if (row === null) {
    return {
      ...base,
      id: null,
      status: "MISSING",
      value: null,
      parts:
        key === "ONLINE_PAYMENT_INCENTIVES"
          ? { product: "MISSING", shipping: "MISSING" }
          : null,
      configVersion: null,
      updatedAt: null,
    };
  }

  const updatedAt = row.updatedAt.toISOString();
  if (key === "ONLINE_PAYMENT_INCENTIVES") {
    const state = incentivesStatus(row.value);
    return {
      ...base,
      id: row.id,
      status: state.status,
      value: row.value,
      parts: state.parts,
      configVersion: state.configVersion ?? updatedAt,
      updatedAt,
    };
  }

  return {
    ...base,
    id: row.id,
    status:
      key === "FREE_SHIPPING_THRESHOLD"
        ? thresholdStatus(row.value)
        : productFreeShippingStatus(row.value),
    value: row.value,
    parts: null,
    configVersion: updatedAt,
    updatedAt,
  };
}
