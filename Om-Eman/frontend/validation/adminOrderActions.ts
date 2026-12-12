import { z } from "zod";
import { orderActionNoteSchema, orderActionReasonSchema } from "./adminOrderActionFields";
import {
  adminIsoDateTimeSchema,
  MANUAL_ORDER_STATUS_VALUES,
  ORDER_STATUS_VALUES,
  PAYMENT_STATUS_VALUES,
} from "./adminOrderCommon";

export const adminOrderStatusBodySchema = z
  .object({
    status: z.enum(MANUAL_ORDER_STATUS_VALUES),
    reason: orderActionReasonSchema.optional(),
    note: orderActionNoteSchema.min(1, "dashboard.validation.required").optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.status === "CANCELED" && !value.reason) {
      ctx.addIssue({
        code: "custom",
        message: "dashboard.validation.required",
        path: ["reason"],
      });
    }
  });

export const adminOrderActionResultSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: z.enum(ORDER_STATUS_VALUES),
  paymentStatus: z.enum(PAYMENT_STATUS_VALUES),
  placedAt: adminIsoDateTimeSchema,
  confirmedAt: adminIsoDateTimeSchema.nullable(),
  preparedAt: adminIsoDateTimeSchema.nullable(),
  shippedAt: adminIsoDateTimeSchema.nullable(),
  deliveredAt: adminIsoDateTimeSchema.nullable(),
  canceledAt: adminIsoDateTimeSchema.nullable(),
  cancelReason: z.string().nullable(),
  grandTotal: z.string(),
  updatedAt: adminIsoDateTimeSchema,
});

export type TAdminOrderStatusBody = z.infer<typeof adminOrderStatusBodySchema>;
export type TAdminOrderActionResult = z.infer<typeof adminOrderActionResultSchema>;
