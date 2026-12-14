import { z } from "zod";
import { adminEntityIdSchema } from "./adminOrderCommon";

const DECIMAL_PATTERN = /^\d{1,14}(?:\.\d{1,4})?$/;
const CODE_PATTERN = /^[A-Za-z0-9_-]{2,40}$/;
const GOVERNORATE_MAX = 60;
const CITY_MAX = 60;
const ETA_MAX_DAYS = 365;

const requiredText = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(max, "dashboard.validation.tooLong");

export const adminShippingTariffPayloadSchema = z
  .object({
    carrierId: adminEntityIdSchema,
    governorate: requiredText(GOVERNORATE_MAX),
    city: z
      .string()
      .trim()
      .max(CITY_MAX, "dashboard.validation.tooLong")
      .nullable(),
    baseCost: z
      .string()
      .trim()
      .regex(DECIMAL_PATTERN, "dashboard.validation.decimalFormat"),
    etaMinDays: z.coerce
      .number()
      .int("dashboard.validation.integerFormat")
      .min(0, "dashboard.validation.integerFormat")
      .max(ETA_MAX_DAYS, "dashboard.validation.integerFormat"),
    etaMaxDays: z.coerce
      .number()
      .int("dashboard.validation.integerFormat")
      .min(0, "dashboard.validation.integerFormat")
      .max(ETA_MAX_DAYS, "dashboard.validation.integerFormat"),
    isActive: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.etaMaxDays < value.etaMinDays) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["etaMaxDays"],
        message: "dashboard.validation.etaOrder",
      });
    }
  });

export const adminShippingCarrierPayloadSchema = z.object({
  name: requiredText(120),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(CODE_PATTERN, "dashboard.validation.codeFormat"),
  isActive: z.boolean(),
});

export type TShippingTariffForm = z.infer<
  typeof adminShippingTariffPayloadSchema
>;
export type TShippingCarrierForm = z.infer<
  typeof adminShippingCarrierPayloadSchema
>;
