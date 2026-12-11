import { z } from "zod";
import {
  listProductQuerySchema,
  type IListProductQuery,
} from "../product/validation.js";
import { paginationMetaSchema } from "./schemas/common.js";
import {
  adminOrderViewDataSchema,
  type IAdminOrderViewData,
} from "./schemas/order-view.js";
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

export const adminOrderIdParamSchema = z.object({
  id: z.string("id is required").trim().min(1, "id is required"),
});

export const listAdminProductsQuerySchema = listProductQuerySchema;

export {
  adminOrderViewDataSchema,
  adminProductListItemSchema,
  type IAdminOrderViewData,
  type IAdminProductListItem,
};

export type IListAdminProductsQuery = IListProductQuery;
