import { z } from "zod";
import type { TMerchantSettingKey } from "@/interface";
import { onlinePaymentDestinationsSchema } from "./onlinePayment";
import {
  INCLUDE_SELECTOR_FIELDS,
  isZeroMoney,
  merchantMoneySchema,
  merchantSelectorShape,
  merchantUtcInstantSchema,
  SELECTOR_FIELDS,
} from "./adminMerchantSettingsFields";

const missing = (ctx: z.RefinementCtx, path: string, message: string) =>
  ctx.addIssue({ code: "custom", path: [path], message });

// Mirrors the backend writer (the backend stays the authority): an enabled
// incentive needs a type and a value above 0; a disabled one may keep zero.
export const incentivePayloadSchema = z
  .object({
    enabled: z.boolean(),
    type: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]).optional(),
    value: merchantMoneySchema.optional(),
    minOrderSubtotal: merchantMoneySchema.optional(),
    maxDiscountAmount: merchantMoneySchema.optional(),
    startsAt: merchantUtcInstantSchema.optional(),
    endsAt: merchantUtcInstantSchema.optional(),
    ...merchantSelectorShape,
  })
  .strict()
  .superRefine((input, ctx) => {
    if (input.enabled) {
      if (!input.type) missing(ctx, "type", "dashboard.validation.required");
      if (input.value === undefined) {
        missing(ctx, "value", "dashboard.validation.required");
      } else if (isZeroMoney(input.value)) {
        missing(ctx, "value", "dashboard.commerce.validation.valuePositive");
      }
    }
    if (input.type === "PERCENTAGE" && input.value !== undefined && Number(input.value) > 100) {
      missing(ctx, "value", "dashboard.commerce.validation.percentMax");
    }
    if (input.startsAt && input.endsAt && input.startsAt >= input.endsAt) {
      missing(ctx, "endsAt", "dashboard.commerce.validation.dateOrder");
    }
  });

export const incentivesPayloadSchema = z
  .object({
    product: incentivePayloadSchema.optional(),
    shipping: incentivePayloadSchema.optional(),
  })
  .strict()
  .refine((input) => input.product !== undefined || input.shipping !== undefined, {
    message: "dashboard.validation.required",
  });

export const thresholdPayloadSchema = z
  .object({ enabled: z.boolean(), amount: merchantMoneySchema.optional() })
  .strict()
  .superRefine((input, ctx) => {
    if (input.enabled && input.amount === undefined) {
      missing(ctx, "amount", "dashboard.validation.required");
    }
  });

export const productFreeShippingPayloadSchema = z
  .object({ enabled: z.boolean(), ...merchantSelectorShape })
  .strict()
  .superRefine((input, ctx) => {
    const hasInclude = INCLUDE_SELECTOR_FIELDS.some((field) => input[field].length > 0);
    if (input.enabled && !hasInclude) {
      missing(ctx, "productIds", "dashboard.commerce.validation.selectorRequired");
    }
  });

export const merchantPayloadSchemas = {
  ONLINE_PAYMENT_INCENTIVES: incentivesPayloadSchema,
  FREE_SHIPPING_THRESHOLD: thresholdPayloadSchema,
  PRODUCT_FREE_SHIPPING: productFreeShippingPayloadSchema,
  ONLINE_PAYMENT_DESTINATIONS: onlinePaymentDestinationsSchema,
} as const satisfies Record<TMerchantSettingKey, z.ZodType>;

export const merchantReasonSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(1000, "dashboard.validation.tooLong");

export const merchantPutBodySchema = (key: TMerchantSettingKey) =>
  z
    .object({ value: merchantPayloadSchemas[key], reason: merchantReasonSchema.optional() })
    .strict();

export { SELECTOR_FIELDS };
