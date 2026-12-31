import { z } from "zod";
import { onlinePaymentChannelSchema, onlinePaymentInstructionsSchema, onlinePaymentMethodIdSchema } from "./onlinePayment";
import { uploadSignatureSchema } from "./paymentProof";

const DECIMAL_STRING_PATTERN = /^\d+(\.\d{1,4})?$/;

export const decimalStringSchema = z.string().regex(DECIMAL_STRING_PATTERN);

const areaIds = { centerId: z.string().trim().max(150).optional(), villageId: z.string().trim().max(150).optional() };
export const checkoutAddressSchema = z.object({
  ...areaIds,
  governorate: z.string("governorate is required").trim().min(2).max(60),
  city: z.string("city is required").trim().min(2).max(60),
  district: z.string().trim().max(60).optional(),
  street: z.string("street is required").trim().min(2).max(200),
  building: z.string().trim().max(60).optional(),
  floor: z.string().trim().max(60).optional(),
  landmark: z.string().trim().max(200).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const checkoutItemSchema = z.object({
  productPackageId: z.string().min(1),
  quantity: z.number().positive().max(1000),
});

const checkoutFieldsSchema = z.object({
  phone: z
    .string("phone is required")
    .trim()
    .regex(/^\+?[\d\s()-]{8,20}$/, "phone must be a valid phone number"),
  firstName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().max(60).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  marketingConsent: z.boolean().optional(),
  recipientName: z.string().trim().min(2).max(120),
  address: checkoutAddressSchema,
  items: z.array(checkoutItemSchema).min(1).max(50),
  couponCode: z.string().trim().min(1).max(60).optional(),
  customerNotes: z.string().trim().max(1000).optional(),
  guestToken: z.string().trim().min(10).max(200).optional(),
  paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"], {
    message: "paymentMethod must be COD or ONLINE_TRANSFER",
  }),
  onlinePaymentChannel: onlinePaymentChannelSchema.optional(),
  onlinePaymentMethodId: onlinePaymentMethodIdSchema.optional(),
});

export const checkoutFormSchema = checkoutFieldsSchema.refine(
  (values) => values.paymentMethod !== "ONLINE_TRANSFER" || !!(values.onlinePaymentMethodId ?? values.onlinePaymentChannel),
  { path: ["onlinePaymentMethodId"], message: "onlinePayment.channelRequired" },
);

export const guestCheckoutSchema = checkoutFieldsSchema.extend({
  quoteId: z.string().trim().min(20).max(4096).optional(),
  proofImageUrl: z.string().max(500).url().optional(),
  transactionReference: z.string().trim().max(100).optional(),
});

export const checkoutQuoteSchema = z
  .object({
    address: z
      .object({
        ...areaIds,
        governorate: z.string().trim().min(2).max(60),
        city: z.string().trim().min(2).max(60),
        district: z.string().trim().max(60).optional(),
      })
      .strict(),
    items: z.array(checkoutItemSchema).min(1).max(50),
    couponCode: z.string().trim().min(1).max(60).optional(),
    paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"]),
    onlinePaymentMethodId: onlinePaymentMethodIdSchema.optional(),
  })
  .strict();

export const checkoutMoneyStringSchema = z.string().regex(/^-?\d+\.\d{4}$/);

export const appliedCheckoutIncentiveSchema = z
  .object({
    kind: z.enum([
      "ONLINE_PRODUCT",
      "ONLINE_SHIPPING",
      "FREE_SHIPPING",
      "COUPON",
    ]),
    applied: z.boolean(),
    reasonCode: z.string().min(1),
    discountType: z.string().nullable(),
    configuredValue: checkoutMoneyStringSchema.nullable(),
    appliedAmount: checkoutMoneyStringSchema,
  })
  .strict();

export const checkoutQuoteResultSchema = z
  .object({
    quoteId: z.string().min(20),
    quoteExpiresAt: z.string().datetime(),
    currency: z.string().min(1),
    paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"]),
    paymentInstructions: onlinePaymentInstructionsSchema.optional(),
    proofUploadSignature: uploadSignatureSchema.optional(),
    configVersion: z.string().nullable(),
    subtotal: checkoutMoneyStringSchema,
    eligibleProductSubtotal: checkoutMoneyStringSchema,
    onlinePaymentProductDiscount: checkoutMoneyStringSchema,
    couponDiscount: checkoutMoneyStringSchema,
    shippingCouponDiscount: checkoutMoneyStringSchema.optional(),
    shippingCouponSkipped: z.boolean().optional(),
    discountTotal: checkoutMoneyStringSchema,
    originalShipping: checkoutMoneyStringSchema,
    onlinePaymentShippingDiscount: checkoutMoneyStringSchema,
    freeShippingDiscount: checkoutMoneyStringSchema,
    shippingDiscountTotal: checkoutMoneyStringSchema,
    effectiveShipping: checkoutMoneyStringSchema,
    freeShippingApplied: z.boolean(),
    freeShippingReason: z.string().nullable(),
    grandTotal: checkoutMoneyStringSchema,
    totalSavings: checkoutMoneyStringSchema,
    appliedIncentives: z.array(appliedCheckoutIncentiveSchema),
  })
  .strict();

export const orderTotalsSchema = z.object({
  subtotal: decimalStringSchema,
  discountTotal: decimalStringSchema,
  shippingTotal: decimalStringSchema,
  grandTotal: decimalStringSchema,
  currency: z.string().trim().min(3).max(8),
});

export const checkoutResultSchema = z.object({
  orderId: z.string().min(1),
  orderNumber: z.string().min(1),
  trackingToken: z
    .string()
    .regex(/^[A-Za-z0-9_-]{43,64}$/, "tracking token is invalid"),
  paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"]),
  paymentId: z.string().min(1),
  paymentInstructions: onlinePaymentInstructionsSchema.optional(),
  paymentStatus: z.enum(["PROOF_UPLOADED", "PENDING"]).optional(),
  totals: orderTotalsSchema,
});

export type TCheckoutForm = z.infer<typeof checkoutFormSchema>;
