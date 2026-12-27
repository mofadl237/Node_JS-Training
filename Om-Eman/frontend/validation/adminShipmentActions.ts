import { z } from "zod";
import { ORDER_ACTION_NOTE_MAX } from "./adminOrderActionFields";
import {
  adminIsoDateTimeSchema,
  adminNonNegativeAmountSchema,
  ORDER_STATUS_VALUES,
  SHIPMENT_STATUS_VALUES,
} from "./adminOrderCommon";

export const SHIPMENT_TRACKING_MAX = 200;
export const COD_SETTLEMENT_REFERENCE_MAX = 200;
export const shipmentCostSchema = z.strictObject({ actualCost: z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/) });

export const adminShipmentCreateBodySchema = z
  .object({
    orderId: z.string().trim().min(1, "dashboard.validation.required"),
    carrierId: z.string().trim().min(1, "dashboard.validation.required"),
    trackingNumber: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(SHIPMENT_TRACKING_MAX, "dashboard.validation.tooLong")
      .optional()
      .nullable(),
    expectedCost: adminNonNegativeAmountSchema,
    issueInvoice: z.boolean().optional(),
    codAmount: adminNonNegativeAmountSchema.optional().nullable(),
    etaMinDays: z.coerce.number().int().min(0).optional().nullable(),
    etaMaxDays: z.coerce.number().int().min(0).optional().nullable(),
    notes: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(ORDER_ACTION_NOTE_MAX, "dashboard.validation.tooLong")
      .optional()
      .nullable(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (
      value.etaMinDays !== null &&
      value.etaMinDays !== undefined &&
      value.etaMaxDays !== null &&
      value.etaMaxDays !== undefined &&
      value.etaMinDays > value.etaMaxDays
    ) {
      ctx.addIssue({
        code: "custom",
        message: "dashboard.orders.shipments.validation.etaRange",
        path: ["etaMinDays"],
      });
    }
  });

export const adminShipmentStatusBodySchema = z
  .object({
    status: z.enum(SHIPMENT_STATUS_VALUES),
    reason: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(1000, "dashboard.validation.tooLong")
      .optional(),
    note: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(2000, "dashboard.validation.tooLong")
      .optional(),
  })
  .strict();

export const adminCodSettlementBodySchema = z
  .object({
    reference: z
      .string()
      .trim()
      .min(1, "dashboard.validation.required")
      .max(COD_SETTLEMENT_REFERENCE_MAX, "dashboard.validation.tooLong"),
  })
  .strict();

export const adminShipmentActionResultSchema = z.object({
  id: z.string(),
  shipmentNumber: z.string(),
  orderId: z.string(),
  carrierId: z.string(),
  trackingNumber: z.string().nullable(),
  status: z.enum(SHIPMENT_STATUS_VALUES),
  expectedCost: z.string().nullable(),
  actualCost: z.string().nullable(),
  codAmount: z.string().nullable(),
  codCollected: z.string().nullable(),
  codSettledAt: adminIsoDateTimeSchema.nullable(),
  codSettlementReference: z.string().nullable(),
  shippedAt: adminIsoDateTimeSchema.nullable(),
  deliveredAt: adminIsoDateTimeSchema.nullable(),
  etaMinDays: z.number().int().nullable(),
  etaMaxDays: z.number().int().nullable(),
  notes: z.string().nullable(),
  createdAt: adminIsoDateTimeSchema,
  updatedAt: adminIsoDateTimeSchema,
  orderStatus: z.enum(ORDER_STATUS_VALUES).optional(),
});

export type TAdminShipmentCreateBody = z.infer<typeof adminShipmentCreateBodySchema>;
export type TAdminShipmentStatusBody = z.infer<typeof adminShipmentStatusBodySchema>;
export type TAdminCodSettlementBody = z.infer<typeof adminCodSettlementBodySchema>;
export type TAdminShipmentActionResult = z.infer<typeof adminShipmentActionResultSchema>;
