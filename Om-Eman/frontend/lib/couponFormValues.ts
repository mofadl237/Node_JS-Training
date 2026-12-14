import type {
  ICouponCreatePayload,
  ICouponRow,
  ICouponUpdatePayload,
} from "@/interface";
import type { TCouponForm } from "@/validation/adminCouponForm";
import { cairoLocalInputToUtc, utcToCairoLocalInput } from "./cairoTime";
import { normalizeArabicDigits } from "./normalizeDigits";

const positiveIntOrNull = (value: string): number | null => {
  const normalized = normalizeArabicDigits(value).trim();
  if (!normalized) return null;
  const parsed = Number.parseInt(normalized, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const isoOrNull = (value: string): string | null =>
  value ? cairoLocalInputToUtc(value) : null;

export const normalizeCouponCode = (value: unknown): string =>
  normalizeArabicDigits(typeof value === "string" ? value : "")
    .trim()
    .toUpperCase();

export const EMPTY_COUPON_FORM: TCouponForm = {
  code: "",
  usageLimit: "",
  perCustomerLimit: "",
  startsAt: "",
  endsAt: "",
  isActive: true,
};

export const couponToFormValues = (row: ICouponRow): TCouponForm => ({
  ...EMPTY_COUPON_FORM,
  code: row.code,
  usageLimit: row.usageLimit !== null ? String(row.usageLimit) : "",
  perCustomerLimit:
    row.perCustomerLimit !== null ? String(row.perCustomerLimit) : "",
  startsAt: utcToCairoLocalInput(row.startsAt),
  endsAt: utcToCairoLocalInput(row.endsAt),
  isActive: row.isActive,
});

export const buildCouponCreateBody = (
  promotionId: string,
  values: TCouponForm,
): ICouponCreatePayload => ({
  promotionId,
  code: normalizeCouponCode(values.code),
  usageLimit: positiveIntOrNull(values.usageLimit),
  perCustomerLimit: positiveIntOrNull(values.perCustomerLimit),
  startsAt: isoOrNull(values.startsAt),
  endsAt: isoOrNull(values.endsAt),
  isActive: values.isActive,
});

export const buildCouponUpdateBody = (
  values: TCouponForm,
): ICouponUpdatePayload => ({
  code: normalizeCouponCode(values.code),
  usageLimit: positiveIntOrNull(values.usageLimit),
  perCustomerLimit: positiveIntOrNull(values.perCustomerLimit),
  startsAt: isoOrNull(values.startsAt),
  endsAt: isoOrNull(values.endsAt),
  isActive: values.isActive,
});
