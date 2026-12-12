import { z } from "zod";
import {
  listProductQuerySchema,
  type IListProductQuery,
} from "../product/validation.js";
import { paginationMetaSchema } from "./schemas/common.js";
import {
  isoDateTime,
  orderStatusValues,
  paymentStatusValues,
} from "./schemas/common.js";
import {
  adminOrderViewDataSchema,
  type IAdminOrderViewData,
} from "./schemas/order-view.js";
import {
  adminOrderListItemSchema,
  type IAdminOrderListItem,
} from "./schemas/order-list.js";
import {
  adminProductListItemSchema,
  type IAdminProductListItem,
} from "./schemas/product.js";

export const adminOrderViewResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: adminOrderViewDataSchema,
});

export const adminProductsResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.array(adminProductListItemSchema),
  meta: paginationMetaSchema,
});

export const adminOrdersResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.array(adminOrderListItemSchema),
  meta: paginationMetaSchema,
});

export const adminOrderIdParamSchema = z.object({
  id: z.string("id is required").trim().min(1, "id is required"),
});

export const listAdminOrdersQuerySchema = z
  .object({
    status: z.enum(orderStatusValues).optional(),
    paymentStatus: z.enum(paymentStatusValues).optional(),
    createdFrom: isoDateTime.optional(),
    createdTo: isoDateTime.optional(),
    q: z.string().trim().min(1).max(200).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  })
  .refine(
    (value) =>
      !value.createdFrom ||
      !value.createdTo ||
      new Date(value.createdFrom) <= new Date(value.createdTo),
    {
      message: "createdTo must not be before createdFrom",
      path: ["createdTo"],
    },
  );

export const listAdminProductsQuerySchema = listProductQuerySchema;

export {
  adminOrderViewDataSchema,
  adminOrderListItemSchema,
  adminProductListItemSchema,
  type IAdminOrderViewData,
  type IAdminOrderListItem,
  type IAdminProductListItem,
};

export type IListAdminOrdersQuery = z.infer<typeof listAdminOrdersQuerySchema>;
export type IListAdminProductsQuery = IListProductQuery;
