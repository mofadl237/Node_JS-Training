import { z } from "zod";

const moneySchema = z
  .union([
    z.string().trim().regex(/^\d+(?:\.\d{1,4})?$/, "must be a non-negative decimal"),
    z.number().finite().nonnegative(),
  ])
  .transform((value) => String(value));

const etaFields = {
  etaMinDays: z.coerce.number().int().min(0),
  etaMaxDays: z.coerce.number().int().min(0),
};

const withEtaRange = <T extends { etaMinDays: number; etaMaxDays: number }>(
  schema: z.ZodType<T>,
) =>
  schema.refine((value) => value.etaMaxDays >= value.etaMinDays, {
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
