import { z } from "zod";
import { cloudinaryUrlSchemaOptional } from "../../shared/cloudinary-url.js";

export const createShippingTariffBaseSchema = z.object({
  carrierId: z.string().trim().min(1, "must not be empty"),
  governorate: z.string().trim().min(1, "must not be empty"),
  city: z.string().trim().min(1, "must not be empty").optional().nullable(),
  baseCost: z.union([z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, "must be a decimal number"), z.number().finite()]),
  etaMinDays: z.coerce.number().int(),
  etaMaxDays: z.coerce.number().int(),
  isActive: z.boolean().optional(),
});

export const updateShippingTariffBaseSchema = z.object({
  carrierId: z.string().trim().min(1, "must not be empty").optional(),
  governorate: z.string().trim().min(1, "must not be empty").optional(),
  city: z.string().trim().min(1, "must not be empty").optional().nullable(),
  baseCost: z.union([z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, "must be a decimal number"), z.number().finite()]).optional(),
  etaMinDays: z.coerce.number().int().optional(),
  etaMaxDays: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
});

const decimalToNumber = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (typeof value === "object" && value !== null && "toString" in value) {
    const parsed = Number((value as { toString: () => string }).toString());
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

export const refineShippingTariffValues = <T extends {
  baseCost?: unknown;
  etaMinDays?: unknown;
  etaMaxDays?: unknown;
}>(value: T, ctx: z.RefinementCtx): void => {
  const baseCost = decimalToNumber(value.baseCost);
  const etaMinDays = decimalToNumber(value.etaMinDays);
  const etaMaxDays = decimalToNumber(value.etaMaxDays);

  if (baseCost !== null && baseCost < 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["baseCost"],
      message: "baseCost must be greater than or equal to 0",
    });
  }

  if (
    etaMinDays !== null &&
    etaMaxDays !== null &&
    etaMaxDays < etaMinDays
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["etaMaxDays"],
      message: "etaMaxDays must be greater than or equal to etaMinDays",
    });
  }
};

export const createShippingTariffSchema = createShippingTariffBaseSchema.superRefine(refineShippingTariffValues);

export const updateShippingTariffSchema = updateShippingTariffBaseSchema;

export const shippingTariffIdParamSchema = z.object({
  id: z.string("id is required").trim().min(1, "id is required"),
});

export const listShippingTariffQuerySchema = z.object({
  q: z.string().trim().min(1).max(200).optional(),
  carrierId: z.string().trim().min(1).optional(),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(["id", "carrierId", "governorate", "city", "baseCost", "etaMinDays", "etaMaxDays", "isActive", "createdAt", "updatedAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type ICreateShippingTariffInput = z.infer<typeof createShippingTariffSchema>;
export type IUpdateShippingTariffInput = z.infer<typeof updateShippingTariffSchema>;
export type IShippingTariffIdParam = z.infer<typeof shippingTariffIdParamSchema>;
export type IListShippingTariffQuery = z.infer<typeof listShippingTariffQuerySchema>;
