import { z } from "zod";
import { adminIsoDateTimeSchema } from "./adminOrderCommon";

export const adminShippingCarrierQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(200).optional(),
    isActive: z.enum(["true", "false"]).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z
      .enum(["id", "name", "code", "createdAt", "updatedAt"])
      .default("name"),
    sortOrder: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

export const adminShippingCarrierSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  contactPerson: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  isActive: z.boolean(),
  supportsApi: z.boolean(),
  notes: z.string().nullable(),
  createdAt: adminIsoDateTimeSchema,
  updatedAt: adminIsoDateTimeSchema,
});

export const adminShippingCarrierListSchema = z.array(adminShippingCarrierSchema);
