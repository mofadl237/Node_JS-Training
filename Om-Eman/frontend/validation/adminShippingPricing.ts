import { z } from "zod";
import {
  adminDecimalStringSchema,
  adminNonNegativeAmountSchema,
} from "./adminOrderCommon";

export const adminShippingPricingLocationIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(64);

export const adminShippingBaseResponseSchema = z
  .object({
    countryCode: z.literal("EG"),
    baseCost: adminDecimalStringSchema,
    etaMinDays: z.number().int(),
    etaMaxDays: z.number().int(),
    isActive: z.boolean(),
    notes: z.string().nullable(),
    datasetKey: z.string().min(1),
  })
  .strict();

export const adminGovernoratePriceResponseSchema = z
  .object({
    locationId: z.string().min(1),
    nameAr: z.string().min(1),
    nameEn: z.string().min(1),
    baseCost: adminDecimalStringSchema,
    etaMinDays: z.number().int(),
    etaMaxDays: z.number().int(),
    isActive: z.boolean(),
  })
  .strict();

export const adminShippingPricingStateSchema = z
  .object({
    configured: z.boolean(),
    base: adminShippingBaseResponseSchema.nullable(),
    overrides: z.array(adminGovernoratePriceResponseSchema),
    governorates: z.array(
      z
        .object({
          id: z.string().min(1),
          nameAr: z.string().min(1),
          nameEn: z.string().min(1),
        })
        .strict(),
    ),
  })
  .strict();

const pricingFields = {
  baseCost: adminNonNegativeAmountSchema,
  etaMinDays: z.coerce.number().int().min(0),
  etaMaxDays: z.coerce.number().int().min(0),
};

export const adminShippingBasePayloadSchema = z
  .object({
    ...pricingFields,
    isActive: z.boolean(),
    notes: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine((value) => value.etaMaxDays >= value.etaMinDays);

export const adminShippingOverridePayloadSchema = z
  .object({
    ...pricingFields,
    isActive: z.boolean(),
  })
  .strict()
  .refine((value) => value.etaMaxDays >= value.etaMinDays);
