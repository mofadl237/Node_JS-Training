import { z } from "zod";
import { PRODUCT_ID_PATTERN } from "./adminProductForm";

export const COUPON_CODE_MAX = 60;

export const COUPON_SORT_BY_VALUES = [
  "id",
  "promotionId",
  "code",
  "customerId",
  "usageLimit",
  "perCustomerLimit",
  "startsAt",
  "endsAt",
  "isActive",
  "createdAt",
  "updatedAt",
] as const;

export const adminCouponCodeSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(COUPON_CODE_MAX, "dashboard.validation.tooLong");

export const adminCouponIdSchema = z
  .string()
  .trim()
  .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat");

export const adminCouponQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(200, "dashboard.validation.tooLong")
      .optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(100),
    sortBy: z.enum(COUPON_SORT_BY_VALUES).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

export const adminCouponRowSchema = z.object({
  id: z.string().trim().regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
  promotionId: z.string().trim().regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat"),
  code: adminCouponCodeSchema,
  customerId: z
    .string()
    .trim()
    .regex(PRODUCT_ID_PATTERN, "dashboard.validation.idFormat")
    .nullable(),
  usageLimit: z.number().int().nullable(),
  perCustomerLimit: z.number().int().nullable(),
  startsAt: z.string().datetime().nullable(),
  endsAt: z.string().datetime().nullable(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const adminCouponListSchema = z.array(adminCouponRowSchema);

export type TAdminCouponQueryForm = z.infer<typeof adminCouponQuerySchema>;
