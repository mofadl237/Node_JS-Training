import { z } from "zod";
import { onlinePaymentChannelSchema } from "./onlinePayment";
import { adminIsoDateTimeSchema, PAYMENT_METHOD_VALUES } from "./adminOrderCommon";

const INCENTIVE_TYPE_VALUES = ["PERCENTAGE", "FIXED_AMOUNT"] as const;

const INCENTIVE_REASON_VALUES = [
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

const COUPON_REASON_VALUES = ["APPLIED", "NONE"] as const;

const FREE_SHIPPING_REASON_VALUES = ["THRESHOLD", "PRODUCT_ALL_ELIGIBLE"] as const;

const onlineApplicationSchema = z.object({
  kind: z.enum(["ONLINE_PRODUCT", "ONLINE_SHIPPING"]),
  applied: z.boolean(),
  reasonCode: z.enum(INCENTIVE_REASON_VALUES),
  discountType: z.enum(INCENTIVE_TYPE_VALUES).nullable(),
  configuredValue: z.string().nullable(),
  appliedAmount: z.string(),
  eligibleSubtotal: z.string().nullable(),
});

const couponApplicationSchema = z.object({
  shippingMode: z.enum(["AMOUNT_OFF", "SET_PRICE", "PERCENT_OFF"]).nullish(),
  applied: z.boolean(),
  reasonCode: z.enum(COUPON_REASON_VALUES),
  discountType: z.enum(INCENTIVE_TYPE_VALUES).nullable(),
  configuredValue: z.string().nullable(),
  appliedAmount: z.string(),
  eligibilitySubtotal: z.string().nullable(),
  discountBase: z.string().nullable(),
});

export const adminOrderIncentiveSnapshotSchema = z.object({
  paymentMethod: z.enum(PAYMENT_METHOD_VALUES),
  onlinePaymentChannel: onlinePaymentChannelSchema.optional(),
  onlinePaymentMethodLabel: z.string().optional(),
  calculatedAt: adminIsoDateTimeSchema,
  subtotal: z.string(),
  eligibleProductSubtotal: z.string(),
  onlinePaymentProductDiscount: z.string(),
  couponDiscount: z.string(),
  onlinePaymentShippingDiscount: z.string(),
  freeShippingApplied: z.boolean(),
  freeShippingReason: z.enum(FREE_SHIPPING_REASON_VALUES).nullable(),
  freeShippingDiscount: z.string(),
  onlineProduct: onlineApplicationSchema,
  onlineShipping: onlineApplicationSchema,
  coupon: couponApplicationSchema,
});

export type TAdminOrderIncentiveSnapshot = z.infer<
  typeof adminOrderIncentiveSnapshotSchema
>;
