import { z } from "zod";
import {
  DISCOUNT_TYPES,
  SHIPPING_MODES,
  PROMOTION_TYPES,
  promotionDecimalTextSchema,
} from "./adminPromotion";

const PROMOTION_NAME_MAX = 200;
const PROMOTION_DESCRIPTION_MAX = 4000;
const LOCAL_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const POSITIVE_DECIMAL_PATTERN = /^(?!0+(?:\.0+)?$)\d{1,14}(?:\.\d{1,4})?$/;
const OPTIONAL_INTEGER_PATTERN = /^[1-9]\d*$/;

const optionalIntegerText = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || OPTIONAL_INTEGER_PATTERN.test(value),
    "dashboard.validation.integerFormat",
  );

const optionalLocalDate = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || LOCAL_INPUT_PATTERN.test(value),
    "dashboard.validation.dateTime",
  );

export const adminPromotionFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(PROMOTION_NAME_MAX, "dashboard.validation.tooLong"),
    description: z
      .string()
      .trim()
      .max(PROMOTION_DESCRIPTION_MAX, "dashboard.validation.tooLong"),
    discountType: z.enum([...DISCOUNT_TYPES, ...SHIPPING_MODES]),
    value: z
      .string()
      .trim()
      .regex(/^\d{1,14}(?:\.\d{1,4})?$/, "dashboard.validation.decimalFormat"),
    maxDiscountAmount: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || POSITIVE_DECIMAL_PATTERN.test(value),
        "dashboard.validation.decimalFormat",
      ),
    minOrderValue: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || POSITIVE_DECIMAL_PATTERN.test(value),
        "dashboard.validation.decimalFormat",
      ),
    startsAt: z
      .string()
      .trim()
      .regex(LOCAL_INPUT_PATTERN, "dashboard.validation.dateTime"),
    endsAt: optionalLocalDate,
    usageLimitTotal: optionalIntegerText,
    usageLimitPerCustomer: optionalIntegerText,
    isActive: z.boolean(),
  })
  .strict()
  .superRefine((values, context) => {
    if (values.discountType !== "SET_PRICE" && !POSITIVE_DECIMAL_PATTERN.test(values.value)) {
      context.addIssue({ code: "custom", path: ["value"], message: "dashboard.validation.decimalFormat" });
    }
    if (["PERCENT_OFF", "PERCENTAGE"].includes(values.discountType) && Number(values.value) > 100) {
      context.addIssue({ code: "custom", path: ["value"], message: "dashboard.promotions.shipping.percentLimit" });
    }
    if (!values.startsAt || !values.endsAt) return;
    if (new Date(values.endsAt).getTime() < new Date(values.startsAt).getTime()) {
      context.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "dashboard.validation.dateOrder",
      });
    }
  });

const nullableDecimal = promotionDecimalTextSchema.optional().nullable();
const nullablePositiveInteger = z.number().int().positive().optional().nullable();
const utcInstant = z.string().datetime();

export const adminPromotionCreatePayloadSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(PROMOTION_NAME_MAX, "dashboard.validation.tooLong"),
    description: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(PROMOTION_DESCRIPTION_MAX, "dashboard.validation.tooLong")
      .optional()
      .nullable(),
    promotionType: z.enum(PROMOTION_TYPES),
    shippingMode: z.enum(SHIPPING_MODES).nullish(),
    discountType: z.enum(DISCOUNT_TYPES),
    value: promotionDecimalTextSchema,
    maxDiscountAmount: nullableDecimal,
    minOrderValue: nullableDecimal,
    startsAt: utcInstant,
    endsAt: utcInstant.optional().nullable(),
    usageLimitTotal: nullablePositiveInteger,
    usageLimitPerCustomer: nullablePositiveInteger,
    isActive: z.boolean().optional(),
  })
  .strict();

export const adminPromotionUpdatePayloadSchema =
  adminPromotionCreatePayloadSchema.partial();

export type TPromotionForm = z.infer<typeof adminPromotionFormSchema>;
export type TPromotionCreatePayload = z.infer<
  typeof adminPromotionCreatePayloadSchema
>;
export type TPromotionUpdatePayload = z.infer<
  typeof adminPromotionUpdatePayloadSchema
>;
