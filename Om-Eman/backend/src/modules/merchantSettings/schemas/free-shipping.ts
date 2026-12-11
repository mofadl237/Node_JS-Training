import { z } from "zod";
import {
  INCLUDE_SELECTOR_KEYS,
  moneySchema,
  pickSelectors,
  selectorShape,
} from "./primitives.js";

// An explicit amount of 0 is a valid engine value (every order reaches the
// threshold, G3 contract) so it is accepted when the owner states it.
export const freeShippingThresholdSchema = z
  .object({
    enabled: z.boolean({ error: "enabled must be true or false" }),
    amount: moneySchema.nullish(),
  })
  .strict()
  .superRefine((input, ctx) => {
    if (input.enabled && (input.amount === undefined || input.amount === null)) {
      ctx.addIssue({
        code: "custom",
        path: ["amount"],
        message: "is required when enabled",
      });
    }
  })
  .transform((input) => ({
    enabled: input.enabled,
    ...(input.amount != null ? { amount: input.amount } : {}),
  }));

// Without an include selector the reader grants no benefit, so an enabled
// rule with none would be a silent no-op. Reject it instead of publishing it.
export const productFreeShippingSchema = z
  .object({
    enabled: z.boolean({ error: "enabled must be true or false" }),
    ...selectorShape,
  })
  .strict()
  .superRefine((input, ctx) => {
    const hasInclude = INCLUDE_SELECTOR_KEYS.some(
      (key) => input[key].length > 0,
    );
    if (input.enabled && !hasInclude) {
      ctx.addIssue({
        code: "custom",
        path: ["productIds"],
        message:
          "at least one product, package, category or subcategory is required when enabled",
      });
    }
  })
  .transform((input) => ({
    enabled: input.enabled,
    ...pickSelectors(input),
  }));
