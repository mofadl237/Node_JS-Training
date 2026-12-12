import { z } from "zod";
import { orderActionReasonSchema } from "./adminOrderActionFields";
import {
  adminEmptyBodySchema,
  adminIsoDateTimeSchema,
  PAYMENT_METHOD_VALUES,
  PAYMENT_STATUS_VALUES,
} from "./adminOrderCommon";
import { adminOrderPaymentSchema } from "./adminOrderParts";

export const adminPaymentListQuerySchema = z
  .object({
    q: z.string().trim().min(1, "dashboard.validation.required").max(200).optional(),
    status: z.enum(PAYMENT_STATUS_VALUES).optional(),
    method: z.enum(PAYMENT_METHOD_VALUES).optional(),
    orderId: z.string().trim().min(1).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  })
  .strict();

export const adminPaymentRowSchema = adminOrderPaymentSchema.extend({
  orderId: z.string(),
});

export const adminPaymentListSchema = z.array(adminPaymentRowSchema);

export const adminPaymentConfirmBodySchema = adminEmptyBodySchema;

export const adminPaymentRejectBodySchema = z
  .object({
    reason: orderActionReasonSchema,
  })
  .strict();

export const adminPaymentReviewResultSchema = z.object({
  payment: z.object({
    id: z.string(),
    orderId: z.string(),
    method: z.enum(PAYMENT_METHOD_VALUES),
    status: z.enum(PAYMENT_STATUS_VALUES),
    amount: z.string(),
    confirmedAt: adminIsoDateTimeSchema.nullable(),
    rejectionReason: z.string().nullable(),
    updatedAt: adminIsoDateTimeSchema,
  }),
  orderPaymentStatus: z.enum(PAYMENT_STATUS_VALUES),
});

export type TAdminPaymentListQuery = z.infer<typeof adminPaymentListQuerySchema>;
export type TAdminPaymentRejectBody = z.infer<typeof adminPaymentRejectBodySchema>;
export type TAdminPaymentReviewResult = z.infer<typeof adminPaymentReviewResultSchema>;
