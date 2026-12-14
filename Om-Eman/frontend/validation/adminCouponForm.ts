import { z } from "zod";
import { adminCouponCodeSchema, adminCouponIdSchema } from "./adminCoupon";

const LOCAL_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const OPTIONAL_INTEGER_PATTERN = /^[1-9]\d*$/;

const optionalIntegerText = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || OPTIONAL_INTEGER_PATTERN.test(value),
    "dashboard.validation.integerFormat",
  );

const optionalLocalDate = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || LOCAL_INPUT_PATTERN.test(value),
    "dashboard.validation.dateTime",
  );

export const adminCouponFormSchema = z
  .object({
    code: adminCouponCodeSchema,
    usageLimit: optionalIntegerText,
    perCustomerLimit: optionalIntegerText,
    startsAt: optionalLocalDate,
    endsAt: optionalLocalDate,
    isActive: z.boolean(),
  })
  .strict()
  .superRefine((values, context) => {
    if (!values.startsAt || !values.endsAt) return;
    if (new Date(values.endsAt).getTime() < new Date(values.startsAt).getTime()) {
      context.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "dashboard.validation.dateOrder",
      });
    }
  });

const nullablePositiveInteger = z.number().int().positive().optional().nullable();
const utcInstant = z.string().datetime();

export const adminCouponCreatePayloadSchema = z
  .object({
    promotionId: adminCouponIdSchema,
    code: adminCouponCodeSchema,
    usageLimit: nullablePositiveInteger,
    perCustomerLimit: nullablePositiveInteger,
    startsAt: utcInstant.optional().nullable(),
    endsAt: utcInstant.optional().nullable(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const adminCouponUpdatePayloadSchema =
  adminCouponCreatePayloadSchema.partial();

export type TCouponForm = z.infer<typeof adminCouponFormSchema>;
export type TCouponCreatePayload = z.infer<typeof adminCouponCreatePayloadSchema>;
export type TCouponUpdatePayload = z.infer<typeof adminCouponUpdatePayloadSchema>;
