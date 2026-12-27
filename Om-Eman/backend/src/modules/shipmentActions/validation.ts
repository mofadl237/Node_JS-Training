import { z } from "zod";
import { shipmentIdParamSchema } from "../shipment/validation.js";

export { shipmentIdParamSchema };

export const actualCostSchema = z.strictObject({
  actualCost: z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/),
});

const nonNegativeAmount = z
  .union([
    z.string().trim().regex(/^\d+(?:\.\d+)?$/, "must be a non-negative decimal"),
    z.number().finite().min(0, "must be non-negative"),
  ])
  .refine((value) => Number(value) >= 0, "must be non-negative");

const shipmentStatusValues = [
  "PENDING",
  "PREPARING",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "CANCELED",
] as const;

export const createShipmentActionSchema = z
  .object({
    orderId: z.string().trim().min(1, "orderId is required"),
    carrierId: z.string().trim().min(1, "carrierId is required"),
    trackingNumber: z
      .string()
      .trim()
      .min(1, "must not be empty")
      .max(200, "must not exceed 200 characters")
      .optional()
      .nullable(),
    expectedCost: nonNegativeAmount,
    issueInvoice: z.boolean().optional(),
    codAmount: nonNegativeAmount.optional().nullable(),
    etaMinDays: z.coerce.number().int().min(0).optional().nullable(),
    etaMaxDays: z.coerce.number().int().min(0).optional().nullable(),
    notes: z
      .string()
      .trim()
      .min(1, "must not be empty")
      .max(2000, "must not exceed 2000 characters")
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
        message: "etaMinDays must be less than or equal to etaMaxDays",
        path: ["etaMinDays"],
      });
    }
  });

export const changeShipmentStatusSchema = z
  .object({
    status: z.enum(shipmentStatusValues),
    reason: z
      .string()
      .trim()
      .min(1, "reason must not be empty")
      .max(1000, "reason must not exceed 1000 characters")
      .optional(),
    note: z
      .string()
      .trim()
      .min(1, "note must not be empty")
      .max(2000, "note must not exceed 2000 characters")
      .optional(),
  })
  .strict();

export const codSettlementSchema = z
  .object({
    reference: z
      .string()
      .trim()
      .min(1, "reference must not be empty")
      .max(200, "reference must not exceed 200 characters"),
  })
  .strict();

export type ICreateShipmentActionBody = z.infer<
  typeof createShipmentActionSchema
>;
export type IChangeShipmentStatusBody = z.infer<
  typeof changeShipmentStatusSchema
>;
export type ICodSettlementBody = z.infer<typeof codSettlementSchema>;
