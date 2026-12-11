import type { IMerchantSelectors } from "@/interface";
import { SELECTOR_FIELDS } from "@/validation/adminMerchantSettingsFields";
import { utcToCairoLocalInput } from "@/lib/cairoTime";
import {
  EMPTY_SELECTORS,
  type IIncentiveFormValues,
  type IProductFreeShippingFormValues,
  type IThresholdFormValues,
} from "./formTypes";

// Tolerant readers: stored JSON may predate the G6a writer (numbers instead of
// decimal strings, the FIXED alias, missing selector arrays).
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text = (value: unknown): string =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";

const ids = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string" && entry !== "")
    : [];

export const readSelectors = (raw: Record<string, unknown>): IMerchantSelectors => {
  const selectors = { ...EMPTY_SELECTORS };
  for (const field of SELECTOR_FIELDS) selectors[field] = ids(raw[field]);
  return selectors;
};

const readType = (value: unknown): IIncentiveFormValues["type"] => {
  if (value === "PERCENTAGE") return "PERCENTAGE";
  return value === "FIXED_AMOUNT" || value === "FIXED" ? "FIXED_AMOUNT" : "";
};

export const incentiveFormDefaults = (raw: unknown): IIncentiveFormValues => {
  const part = isRecord(raw) ? raw : {};
  return {
    enabled: part["enabled"] === true,
    type: readType(part["type"]),
    value: text(part["value"]),
    minOrderSubtotal: text(part["minOrderSubtotal"]),
    maxDiscountAmount: text(part["maxDiscountAmount"]),
    startsAt: utcToCairoLocalInput(text(part["startsAt"])),
    endsAt: utcToCairoLocalInput(text(part["endsAt"])),
    ...readSelectors(part),
  };
};

export const thresholdFormDefaults = (raw: unknown): IThresholdFormValues => {
  const part = isRecord(raw) ? raw : {};
  return { enabled: part["enabled"] === true, amount: text(part["amount"]) };
};

export const productFreeShippingFormDefaults = (
  raw: unknown,
): IProductFreeShippingFormValues => {
  const part = isRecord(raw) ? raw : {};
  return { enabled: part["enabled"] === true, ...readSelectors(part) };
};

export const storedIncentivePart = (raw: unknown, kind: "product" | "shipping"): unknown => {
  if (!isRecord(raw)) return undefined;
  return raw[kind];
};
