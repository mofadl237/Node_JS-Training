import { z } from "zod";
import {
  adminIsoDateTimeSchema,
  ORDER_STATUS_VALUES,
  PAYMENT_METHOD_VALUES,
  PAYMENT_STATUS_VALUES,
  SHIPMENT_STATUS_VALUES,
} from "./adminOrderCommon";

export const adminOrderListQueryBaseSchema = z
  .object({
    status: z.enum(ORDER_STATUS_VALUES).optional(),
    paymentStatus: z.enum(PAYMENT_STATUS_VALUES).optional(),
    createdFrom: adminIsoDateTimeSchema.optional(),
    createdTo: adminIsoDateTimeSchema.optional(),
    q: z.string().trim().min(1, "dashboard.validation.required").max(200).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  })
  .strict();

export const adminOrderListQuerySchema = adminOrderListQueryBaseSchema.refine(
  (value) =>
    !value.createdFrom ||
    !value.createdTo ||
    new Date(value.createdFrom) <= new Date(value.createdTo),
  { message: "dashboard.validation.dateOrder", path: ["createdTo"] },
);

export const adminOrderListRowSchema = z.object({
  branchMode: z.enum(["pickup", "delivery"]).nullish(),
  id: z.string(),
  orderNumber: z.string(),
  status: z.enum(ORDER_STATUS_VALUES),
  paymentStatus: z.enum(PAYMENT_STATUS_VALUES),
  placedAt: adminIsoDateTimeSchema,
  grandTotal: z.string(),
  customer: z.object({
    firstName: z.string().nullable(),
    lastName: z.string().nullable(),
    phone: z.string().nullable(),
    isGuest: z.boolean(),
  }),
  paymentMethod: z.enum(PAYMENT_METHOD_VALUES).nullable(),
  itemsCount: z.number().int().nonnegative(),
  items: z.array(z.object({
    productNameArSnapshot: z.string(),
    productNameEnSnapshot: z.string().nullable(),
    packageNameArSnapshot: z.string().nullable(),
    packageNameEnSnapshot: z.string().nullable(),
    quantity: z.string(),
  })).default([]),
  activeShipmentStatus: z.enum(SHIPMENT_STATUS_VALUES).nullable(),
});

export const adminOrderListSchema = z.array(adminOrderListRowSchema);

export type TAdminOrderListQuery = z.infer<typeof adminOrderListQuerySchema>;
