import { z } from "zod";
import { onlinePaymentChannelSchema, onlinePaymentInstructionsSchema, onlinePaymentMethodIdSchema } from "../../../config/online-payment.js";
import { uploadSignatureSchema } from "../../uploads/validation.js";

const areaIds = { centerId: z.string().trim().min(1).max(150).optional(), villageId: z.string().trim().min(1).max(150).optional() };
const addressSchema = z.object({
  ...areaIds,
  governorate: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(60),
  district: z.string().trim().max(60).optional(),
  street: z.string().trim().min(2).max(200),
  building: z.string().trim().max(60).optional(),
  floor: z.string().trim().max(60).optional(),
  landmark: z.string().trim().max(200).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const guestCheckoutSchema = z.object({
  phone: z
    .string("phone is required")
    .trim()
    .regex(/^\+?[\d\s()-]{8,20}$/, "phone must be a valid phone number"),
  firstName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().max(60).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  marketingConsent: z.boolean().optional(),
  recipientName: z.string().trim().min(2).max(120),
  address: addressSchema,
  items: z
    .array(
      z.object({
        productPackageId: z.string().min(1),
        quantity: z.number().positive().max(1000),
      }),
    )
    .min(1, "at least one item is required")
    .max(50),
  couponCode: z.string().trim().min(1).max(60).optional(),
  customerNotes: z.string().trim().max(1000).optional(),
  guestToken: z.string().trim().min(10).max(200).optional(),
  clientIp: z.string().trim().max(60).optional(),
  quoteId: z.string().trim().min(20).max(4096).optional(),
  paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"], {
    message: "paymentMethod must be COD or ONLINE_TRANSFER",
  }),
  onlinePaymentChannel: onlinePaymentChannelSchema.optional(),
  onlinePaymentMethodId: onlinePaymentMethodIdSchema.optional(),
  proofImageUrl: z.string().trim().max(500).url().optional(),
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
    items: z
      .array(
        z
          .object({
            productPackageId: z.string().min(1),
            quantity: z.number().positive().max(1000),
          })
          .strict(),
      )
      .min(1, "at least one item is required")
      .max(50),
    couponCode: z.string().trim().min(1).max(60).optional(),
    paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"], {
      message: "paymentMethod must be COD or ONLINE_TRANSFER",
    }),
    onlinePaymentMethodId: onlinePaymentMethodIdSchema.optional(),
  })
  .strict();

const moneyString = z.string().regex(/^-?\d+\.\d{4}$/);

const appliedIncentiveSchema = z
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
    configuredValue: moneyString.nullable(),
    appliedAmount: moneyString,
  })
  .strict();

export const checkoutQuoteResponseSchema = z
  .object({
    quoteId: z.string().min(20),
    quoteExpiresAt: z.string().datetime(),
    currency: z.string().min(1),
    paymentMethod: z.enum(["COD", "ONLINE_TRANSFER"]),
    paymentInstructions: onlinePaymentInstructionsSchema.optional(),
    proofUploadSignature: uploadSignatureSchema.optional(),
    configVersion: z.string().nullable(),
    subtotal: moneyString,
    eligibleProductSubtotal: moneyString,
    onlinePaymentProductDiscount: moneyString,
    couponDiscount: moneyString,
    shippingCouponDiscount: moneyString,
    shippingCouponSkipped: z.boolean(),
    discountTotal: moneyString,
    originalShipping: moneyString,
    onlinePaymentShippingDiscount: moneyString,
    freeShippingDiscount: moneyString,
    shippingDiscountTotal: moneyString,
    effectiveShipping: moneyString,
    freeShippingApplied: z.boolean(),
    freeShippingReason: z.string().nullable(),
    grandTotal: moneyString,
    totalSavings: moneyString,
    appliedIncentives: z.array(appliedIncentiveSchema),
  })
  .strict();
