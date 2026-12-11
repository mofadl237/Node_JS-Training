import { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  moneySchema,
  pickSelectors,
  selectorShape,
  utcInstantSchema,
  type TSelectors,
} from "./primitives.js";

const INCENTIVE_TYPES = ["PERCENTAGE", "FIXED_AMOUNT"] as const;

// Strict writer for one online-payment incentive. It is deliberately stricter
// than the lenient reader in online-payment-incentives-config.service.ts:
// every value it accepts must be read back as status OK (or DISABLED).
const incentiveInputSchema = z
  .object({
    enabled: z.boolean({ error: "enabled must be true or false" }),
    type: z.enum(INCENTIVE_TYPES).nullish(),
    value: moneySchema.nullish(),
    minOrderSubtotal: moneySchema.nullish(),
    maxDiscountAmount: moneySchema.nullish(),
    startsAt: utcInstantSchema.nullish(),
    endsAt: utcInstantSchema.nullish(),
    ...selectorShape,
  })
  .strict()
  .superRefine((input, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (input.enabled) {
      if (!input.type) issue("type", "is required when enabled");
      if (input.value === undefined || input.value === null) {
        issue("value", "is required when enabled");
      } else if (new Prisma.Decimal(input.value).isZero()) {
        issue("value", "must be greater than 0 when enabled");
      }
    }
    if (
      input.type === "PERCENTAGE" &&
      input.value !== undefined &&
      input.value !== null &&
      new Prisma.Decimal(input.value).greaterThan(100)
    ) {
      issue("value", "percentage must not exceed 100");
    }
    if (input.startsAt && input.endsAt && input.startsAt >= input.endsAt) {
      issue("endsAt", "must be later than startsAt");
    }
  })
  .transform((input) => {
    const selectors: TSelectors = pickSelectors(input);
    return {
      enabled: input.enabled,
      ...(input.type ? { type: input.type } : {}),
      ...(input.value != null ? { value: input.value } : {}),
      ...(input.minOrderSubtotal != null
        ? { minOrderSubtotal: input.minOrderSubtotal }
        : {}),
      ...(input.maxDiscountAmount != null
        ? { maxDiscountAmount: input.maxDiscountAmount }
        : {}),
      ...(input.startsAt ? { startsAt: input.startsAt } : {}),
      ...(input.endsAt ? { endsAt: input.endsAt } : {}),
      ...selectors,
    };
  });

// `configVersion`/`version` are rejected by .strict(): the server alone
// generates the version on every change (Q-D13A-21).
export const onlinePaymentIncentivesSchema = z
  .object({
    product: incentiveInputSchema.optional(),
    shipping: incentiveInputSchema.optional(),
  })
  .strict()
  .refine((input) => input.product !== undefined || input.shipping !== undefined, {
    message: "at least one of product or shipping is required",
  });

export type TOnlinePaymentIncentivesInput = z.output<
  typeof onlinePaymentIncentivesSchema
>;
