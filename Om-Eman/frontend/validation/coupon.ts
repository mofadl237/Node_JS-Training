import { z } from "zod";
import { decimalStringSchema } from "./checkout";

export const couponValidateSchema = z.object({
  address: z.object({ governorate: z.string().trim().min(2).max(60), city: z.string().trim().min(2).max(60) }).optional(),
  paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"]).optional(),
  couponCode: z.string("coupon code is required").trim().min(1).max(60),
  items: z
    .array(
      z.object({
        productPackageId: z.string().min(1),
        quantity: z.number().positive().max(1000),
      }),
    )
    .min(1)
    .max(50),
});

export const couponPreviewSchema = z.object({
  shippingDiscount: decimalStringSchema.optional(),
  effectiveShipping: decimalStringSchema.optional(),
  shippingCouponSkipped: z.boolean().optional(),
  valid: z.boolean(),
  couponCode: z.string().min(1),
  discountType: z.string().min(1),
  discount: decimalStringSchema,
  subtotal: decimalStringSchema,
  discountedSubtotal: decimalStringSchema,
});

export type TCouponValidatePayload = z.infer<typeof couponValidateSchema>;
