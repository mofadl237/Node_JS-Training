import { z } from "zod";
import { normalizeArabicDigits, normalizeDecimalInput } from "@/lib/normalizeDigits";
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
    etaMinDays: z.number().int().nullable(),
    etaMaxDays: z.number().int().nullable(),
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
    etaMinDays: z.number().int().nullable(),
    etaMaxDays: z.number().int().nullable(),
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

const days = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const text = normalizeArabicDigits(value.trim());
  return text === "" ? null : /^\d+$/.test(text) ? Number(text) : text;
}, z.number().int().nonnegative().nullable());

const pricingFields = {
  baseCost: z.preprocess((value) => typeof value === "string" ? normalizeDecimalInput(value) : value,
    adminNonNegativeAmountSchema.transform(String).pipe(z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/))),
  etaMinDays: days,
  etaMaxDays: days,
};

const validRange = ({ etaMinDays: min, etaMaxDays: max }: { etaMinDays: number | null; etaMaxDays: number | null }) =>
  min === null || max === null ? min === max : max >= min;

export const adminShippingBasePayloadSchema = z
  .object({
    ...pricingFields,
    isActive: z.boolean(),
    notes: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine(validRange, { path: ["etaMaxDays"] });

export const adminShippingOverridePayloadSchema = z
  .object({
    ...pricingFields,
    isActive: z.boolean(),
  })
  .strict()
  .refine(validRange, { path: ["etaMaxDays"] });
