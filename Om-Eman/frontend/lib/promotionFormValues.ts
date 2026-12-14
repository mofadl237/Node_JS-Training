import type {
  IPromotionCreatePayload,
  IPromotionRow,
  IPromotionUpdatePayload,
} from "@/interface";
import type { TPromotionForm } from "@/validation/adminPromotionForm";
import { cairoLocalInputToUtc, utcToCairoLocalInput } from "./cairoTime";
import { normalizeArabicDigits, normalizeDecimalInput } from "./normalizeDigits";

const EMPTY_DESCRIPTION = "";

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const nullableText = (value: string): string | null => value || null;

const nullableDecimal = (value: string): string | null => {
  const normalized = normalizeDecimalInput(value);
  return normalized || null;
};

const positiveIntOrNull = (value: string): number | null => {
  const normalized = normalizeArabicDigits(value).trim();
  if (!normalized) return null;
  const parsed = Number.parseInt(normalized, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const isoOrNull = (value: string): string | null =>
  value ? cairoLocalInputToUtc(value) : null;

export const EMPTY_PROMOTION_FORM: TPromotionForm = {
  name: "",
  description: EMPTY_DESCRIPTION,
  discountType: "PERCENTAGE",
  value: "",
  maxDiscountAmount: "",
  minOrderValue: "",
  startsAt: "",
  endsAt: "",
  usageLimitTotal: "",
  usageLimitPerCustomer: "",
  isActive: true,
};

export const createPromotionFormValues = (): TPromotionForm => ({
  ...EMPTY_PROMOTION_FORM,
  startsAt: utcToCairoLocalInput(new Date().toISOString()),
});

export const promotionToFormValues = (row: IPromotionRow): TPromotionForm => ({
  ...EMPTY_PROMOTION_FORM,
  name: row.name,
  description: row.description ?? EMPTY_DESCRIPTION,
  discountType: row.discountType,
  value: row.value,
  maxDiscountAmount: row.maxDiscountAmount ?? "",
  minOrderValue: row.minOrderValue ?? "",
  startsAt: utcToCairoLocalInput(row.startsAt),
  endsAt: utcToCairoLocalInput(row.endsAt),
  usageLimitTotal: row.usageLimitTotal !== null ? String(row.usageLimitTotal) : "",
  usageLimitPerCustomer:
    row.usageLimitPerCustomer !== null ? String(row.usageLimitPerCustomer) : "",
  isActive: row.isActive,
});

export const buildPromotionCreateBody = (
  values: TPromotionForm,
): IPromotionCreatePayload => ({
  name: text(values.name),
  description: nullableText(text(values.description)),
  promotionType: "COUPON",
  discountType: values.discountType,
  value: normalizeDecimalInput(values.value),
  maxDiscountAmount: nullableDecimal(values.maxDiscountAmount),
  minOrderValue: nullableDecimal(values.minOrderValue),
  startsAt: cairoLocalInputToUtc(values.startsAt) ?? "",
  endsAt: isoOrNull(values.endsAt),
  usageLimitTotal: positiveIntOrNull(values.usageLimitTotal),
  usageLimitPerCustomer: positiveIntOrNull(values.usageLimitPerCustomer),
  isActive: values.isActive,
});

export const buildPromotionUpdateBody = (
  values: TPromotionForm,
): IPromotionUpdatePayload => ({
  name: text(values.name),
  description: nullableText(text(values.description)),
  discountType: values.discountType,
  value: normalizeDecimalInput(values.value),
  maxDiscountAmount: nullableDecimal(values.maxDiscountAmount),
  minOrderValue: nullableDecimal(values.minOrderValue),
  startsAt: cairoLocalInputToUtc(values.startsAt) ?? "",
  endsAt: isoOrNull(values.endsAt),
  usageLimitTotal: positiveIntOrNull(values.usageLimitTotal),
  usageLimitPerCustomer: positiveIntOrNull(values.usageLimitPerCustomer),
  isActive: values.isActive,
});
