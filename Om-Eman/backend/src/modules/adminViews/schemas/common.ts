import { z } from "zod";

export const orderStatusValues = [
  "RECEIVED",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
  "FAILED_DELIVERY",
] as const;

export const paymentStatusValues = [
  "PENDING",
  "PROOF_UPLOADED",
  "CONFIRMED",
  "REJECTED",
  "CANCELED",
] as const;

export const paymentMethodValues = ["ONLINE_TRANSFER", "COD"] as const;

export const shipmentStatusValues = [
  "PENDING",
  "PREPARING",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "CANCELED",
] as const;

export const invoiceStatusValues = ["ISSUED", "VOID"] as const;

export const productStatusValues = [
  "DRAFT",
  "ACTIVE",
  "INACTIVE",
  "ARCHIVED",
] as const;

export const productTypeValues = ["FINISHED", "PREDEFINED_BUNDLE"] as const;

export const isoDateTime = z.iso.datetime({ offset: true });

export const paginationMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive().max(100),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});
