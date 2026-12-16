import { z } from "zod";

const moneySchema = z
  .union([
    z.string().trim().regex(/^\d+(?:\.\d{1,4})?$/, "must be a non-negative decimal"),
    z.number().finite().nonnegative(),
  ])
  .transform((value) => String(value));

const etaFields = {
  etaMinDays: z.number().int().nonnegative().nullable(),
  etaMaxDays: z.number().int().nonnegative().nullable(),
};

const withEtaRange = <T extends { etaMinDays: number | null; etaMaxDays: number | null }>(
  schema: z.ZodType<T>,
) =>
  schema.refine(({ etaMinDays: min, etaMaxDays: max }) =>
    min === null || max === null ? min === max : max >= min, {
    path: ["etaMaxDays"],
    message: "etaMaxDays must be greater than or equal to etaMinDays",
  });

export const saveShippingBaseSchema = withEtaRange(
  z.object({
    baseCost: moneySchema,
    ...etaFields,
    isActive: z.boolean().default(true),
    notes: z.string().trim().max(500).optional().nullable(),
  }),
);

export const saveGovernoratePriceSchema = withEtaRange(
  z.object({
    baseCost: moneySchema,
    ...etaFields,
    isActive: z.boolean().default(true),
  }),
);

export const shippingPricingLocationIdSchema = z.object({
  locationId: z.string().trim().min(1),
});

export type ISaveShippingBaseInput = z.infer<typeof saveShippingBaseSchema>;
export type ISaveGovernoratePriceInput = z.infer<
  typeof saveGovernoratePriceSchema
>;
