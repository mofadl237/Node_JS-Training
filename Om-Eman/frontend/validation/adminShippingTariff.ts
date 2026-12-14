import { z } from "zod";
import {
  adminDecimalStringSchema,
  adminEntityIdSchema,
  adminIsoDateTimeSchema,
} from "./adminOrderCommon";

export const SHIPPING_TARIFF_SORT_BY_VALUES = [
  "id",
  "carrierId",
  "governorate",
  "city",
  "baseCost",
  "etaMinDays",
  "etaMaxDays",
  "isActive",
  "createdAt",
  "updatedAt",
] as const;

export const adminShippingTariffIdSchema = adminEntityIdSchema;

export const adminShippingTariffQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(200).optional(),
    carrierId: z.string().trim().min(1).optional(),
    isActive: z.enum(["true", "false"]).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(100),
    sortBy: z.enum(SHIPPING_TARIFF_SORT_BY_VALUES).default("governorate"),
    sortOrder: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

export const adminShippingTariffRowSchema = z.object({
  id: z.string(),
  carrierId: z.string(),
  governorate: z.string(),
  city: z.string().nullable(),
  baseCost: adminDecimalStringSchema,
  etaMinDays: z.number().int(),
  etaMaxDays: z.number().int(),
  isActive: z.boolean(),
  createdAt: adminIsoDateTimeSchema,
  updatedAt: adminIsoDateTimeSchema,
});

export const adminShippingTariffListSchema = z.array(
  adminShippingTariffRowSchema,
);

export type TAdminShippingTariffQueryForm = z.infer<
  typeof adminShippingTariffQuerySchema
>;
