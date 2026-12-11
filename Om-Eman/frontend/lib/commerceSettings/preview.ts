import type { IMerchantIncentivePayload, TIncentiveKind } from "@/interface";
import { SELECTOR_FIELDS } from "@/validation/adminMerchantSettingsFields";

// Informational text only (Q-D13A-22). It restates the saved configuration; it
// never computes a total, a discount or a price (no second calculation path).
export interface IPreviewLine {
  key: string;
  values: Record<string, string | number>;
}

const INCLUDE_FIELDS = SELECTOR_FIELDS.slice(0, 4);
const EXCLUDE_FIELDS = SELECTOR_FIELDS.slice(4);

const countOf = (
  payload: IMerchantIncentivePayload,
  fields: readonly (typeof SELECTOR_FIELDS)[number][],
): number => fields.reduce((sum, field) => sum + payload[field].length, 0);

const benefitLine = (kind: TIncentiveKind, payload: IMerchantIncentivePayload): IPreviewLine => {
  const isPercent = payload.type === "PERCENTAGE";
  const base = kind === "product" ? "product" : "shipping";
  return {
    key: `${base}${isPercent ? "Percent" : "Fixed"}`,
    values: { value: Number(payload.value ?? 0) },
  };
};

const windowLine = (payload: IMerchantIncentivePayload, format: (iso: string) => string): IPreviewLine => {
  if (payload.startsAt && payload.endsAt) {
    return { key: "windowBoth", values: { start: format(payload.startsAt), end: format(payload.endsAt) } };
  }
  if (payload.startsAt) return { key: "windowStart", values: { start: format(payload.startsAt) } };
  if (payload.endsAt) return { key: "windowEnd", values: { end: format(payload.endsAt) } };
  return { key: "windowOpen", values: {} };
};

export const describeIncentive = (
  kind: TIncentiveKind,
  payload: IMerchantIncentivePayload,
  format: (iso: string) => string,
): IPreviewLine[] => {
  if (!payload.enabled) return [{ key: "disabled", values: {} }];

  const lines: IPreviewLine[] = [benefitLine(kind, payload), windowLine(payload, format)];
  const includes = countOf(payload, INCLUDE_FIELDS);
  const excludes = countOf(payload, EXCLUDE_FIELDS);
  if (includes === 0 && excludes === 0) lines.push({ key: "scopeAll", values: {} });
  if (includes > 0) lines.push({ key: "scopeIncluded", values: { count: includes } });
  if (excludes > 0) lines.push({ key: "scopeExcluded", values: { count: excludes } });
  if (kind === "shipping" && includes + excludes > 0) lines.push({ key: "shippingAllItems", values: {} });
  if (payload.minOrderSubtotal) lines.push({ key: "minOrder", values: { amount: Number(payload.minOrderSubtotal) } });
  if (payload.maxDiscountAmount) lines.push({ key: "maxDiscount", values: { amount: Number(payload.maxDiscountAmount) } });
  lines.push({ key: "codNever", values: {} });
  return lines;
};
