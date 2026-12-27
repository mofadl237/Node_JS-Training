import { z } from "zod";
import { onlinePaymentChannelSchema } from "../../../config/online-payment.js";
import { isoDateTime, paymentMethodValues } from "./common.js";

const incentiveTypeValues = ["PERCENTAGE", "FIXED_AMOUNT"] as const;

const incentiveReasonValues = [
  "APPLIED",
  "PAYMENT_METHOD_COD",
  "MISSING_CONFIG",
  "INVALID_CONFIG",
  "DISABLED",
  "NOT_STARTED",
  "EXPIRED",
  "MIN_ORDER",
  "NO_ELIGIBLE_ITEMS",
  "NOT_ALL_ITEMS_ELIGIBLE",
  "FREE_SHIPPING_WINS",
  "SHIPPING_COUPON_WINS",
] as const;

const couponReasonValues = ["APPLIED", "NONE"] as const;

const freeShippingReasonValues = [
  "THRESHOLD",
  "PRODUCT_ALL_ELIGIBLE",
] as const;

const onlineApplicationSchema = z.object({
  kind: z.enum(["ONLINE_PRODUCT", "ONLINE_SHIPPING"]),
  applied: z.boolean(),
  reasonCode: z.enum(incentiveReasonValues),
  discountType: z.enum(incentiveTypeValues).nullable(),
  configuredValue: z.string().nullable(),
  appliedAmount: z.string(),
  eligibleSubtotal: z.string().nullable(),
});

const couponApplicationSchema = z.object({
  shippingMode: z.enum(["AMOUNT_OFF", "SET_PRICE", "PERCENT_OFF"]).nullish(),
  applied: z.boolean(),
  reasonCode: z.enum(couponReasonValues),
  discountType: z.enum([...incentiveTypeValues, "FIXED"]).nullable().transform((value) => value === "FIXED" ? "FIXED_AMOUNT" : value),
  configuredValue: z.string().nullable(),
  appliedAmount: z.string(),
  eligibilitySubtotal: z.string().nullable(),
  discountBase: z.string().nullable(),
});

// Only the pricing outcome is exposed: type, value, reason and time. Internal
// selectors (IDs, thresholds, date windows) and the combination flags are
// stripped by this schema before the response leaves the server.
export const incentiveSnapshotSchema = z.object({
  paymentMethod: z.enum(paymentMethodValues),
  onlinePaymentChannel: onlinePaymentChannelSchema.optional(),
  onlinePaymentMethodLabel: z.string().optional(),
  calculatedAt: isoDateTime,
  subtotal: z.string(),
  eligibleProductSubtotal: z.string(),
  onlinePaymentProductDiscount: z.string(),
  couponDiscount: z.string(),
  onlinePaymentShippingDiscount: z.string(),
  freeShippingApplied: z.boolean(),
  freeShippingReason: z.enum(freeShippingReasonValues).nullable(),
  freeShippingDiscount: z.string(),
  onlineProduct: onlineApplicationSchema,
  onlineShipping: onlineApplicationSchema,
  coupon: couponApplicationSchema,
});
