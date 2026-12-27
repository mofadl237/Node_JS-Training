import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";

const DECIMAL_PATTERN = /^-?\d{1,14}(?:\.\d{1,4})?$/;
const PROMOTION_NAME_MAX = 200;
const PROMOTION_DESCRIPTION_MAX = 4000;

export const PROMOTION_SORT_BY_VALUES = [
  "id",
  "name",
  "description",
  "promotionType",
  "discountType",
  "value",
  "maxDiscountAmount",
  "minOrderValue",
  "startsAt",
  "endsAt",
  "usageLimitTotal",
  "usageLimitPerCustomer",
  "allowOnDiscountedItems",
  "audienceMinOrders",
  "audienceMaxOrders",
  "audienceMinSpent",
  "isActive",
  "createdAt",
  "updatedAt",
] as const;

export const PROMOTION_TYPES = [
  "PRODUCT_DISCOUNT",
  "CATEGORY_DISCOUNT",
  "STOREWIDE_DISCOUNT",
  "COUPON",
  "FREE_SHIPPING",
] as const;

export const DISCOUNT_TYPES = ["FIXED", "PERCENTAGE"] as const;
export const SHIPPING_MODES = ["AMOUNT_OFF", "SET_PRICE", "PERCENT_OFF"] as const;

export const promotionDecimalTextSchema = z
  .string()
  .trim()
  .regex(DECIMAL_PATTERN, "dashboard.validation.decimalFormat");

export const adminPromotionIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

export const adminPromotionQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(200, "dashboard.validation.tooLong")
      .optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(100),
    sortBy: z.enum(PROMOTION_SORT_BY_VALUES).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

export const adminPromotionRowSchema = z.object({
  shippingMode: z.enum(SHIPPING_MODES).nullish(),
  id: z.string().trim().regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
  name: z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(PROMOTION_NAME_MAX, "dashboard.validation.tooLong"),
  description: z
    .string()
    .trim()
    .max(PROMOTION_DESCRIPTION_MAX, "dashboard.validation.tooLong")
    .nullable(),
  promotionType: z.enum(PROMOTION_TYPES),
  discountType: z.enum(DISCOUNT_TYPES),
  value: promotionDecimalTextSchema,
  maxDiscountAmount: promotionDecimalTextSchema.nullable(),
  minOrderValue: promotionDecimalTextSchema.nullable(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().nullable(),
  usageLimitTotal: z.number().int().nullable(),
  usageLimitPerCustomer: z.number().int().nullable(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const adminPromotionListSchema = z.array(adminPromotionRowSchema);

export type TAdminPromotionQueryForm = z.infer<typeof adminPromotionQuerySchema>;
