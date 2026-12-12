import type { NextFunction, Request, Response } from "express";
import type { ZodIssue } from "zod";
import { z } from "zod";
import { onlinePaymentDestinationsSchema } from "../../config/online-payment.js";
import { ValidationError } from "../../shared/errors.js";
import {
  MANAGED_SETTING_KEYS,
  type TManagedSettingKey,
} from "../../shared/managed-settings.js";
import {
  freeShippingThresholdSchema,
  productFreeShippingSchema,
} from "./schemas/free-shipping.js";
import { onlinePaymentIncentivesSchema } from "./schemas/incentive.js";

export const merchantSettingKeyParamSchema = z.object({
  key: z.enum(MANAGED_SETTING_KEYS, {
    error: `key must be one of: ${MANAGED_SETTING_KEYS.join(", ")}`,
  }),
});

export const putMerchantSettingBodySchema = z
  .object({
    value: z.unknown().refine((value) => value !== undefined, {
      message: "value is required",
    }),
    reason: z
      .string()
      .trim()
      .min(1, "reason must not be empty")
      .max(1000, "reason must not exceed 1000 characters")
      .optional(),
  })
  .strict();

export type IPutMerchantSettingBody = z.infer<
  typeof putMerchantSettingBodySchema
>;

const VALUE_SCHEMAS = {
  ONLINE_PAYMENT_INCENTIVES: onlinePaymentIncentivesSchema,
  FREE_SHIPPING_THRESHOLD: freeShippingThresholdSchema,
  PRODUCT_FREE_SHIPPING: productFreeShippingSchema,
  ONLINE_PAYMENT_DESTINATIONS: onlinePaymentDestinationsSchema,
} as const satisfies Record<TManagedSettingKey, z.ZodType>;

function rejectIssues(issues: ZodIssue[]): never {
  const errors = issues.map((issue) => {
    const field =
      issue.path.length > 0 ? ["value", ...issue.path].join(".") : "value";
    return { field, message: `${field}: ${issue.message || "invalid"}` };
  });
  throw new ValidationError(errors[0]?.message ?? "Validation failed", "VALIDATION_ERROR", {
    errors,
  });
}

// Returns the canonical JSON the checkout readers understand. Throws a 400
// ValidationError (same envelope as validateBody) for anything else.
export function parseManagedSettingValue(
  key: TManagedSettingKey,
  value: unknown,
): Record<string, unknown> {
  const result = VALUE_SCHEMAS[key].safeParse(value);
  if (!result.success) rejectIssues(result.error.issues);
  return result.data as Record<string, unknown>;
}

// Runs after validateParams + validateBody: replaces body.value with its
// canonical form so the service only ever sees validated data.
export function validateMerchantSettingValue(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const key = req.params["key"] as TManagedSettingKey;
  const body = req.body as IPutMerchantSettingBody;
  req.body = { ...body, value: parseManagedSettingValue(key, body.value) };
  next();
}
