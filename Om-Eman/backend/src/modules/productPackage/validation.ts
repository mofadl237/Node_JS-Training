import { z } from "zod";
import { cloudinaryUrlSchemaOptional } from "../../shared/cloudinary-url.js";

export const createProductPackageBaseSchema = z.object({
  productId: z.string().trim().min(1, "must not be empty"),
  sku: z.string().trim().min(1, "must not be empty"),
  barcode: z.string().trim().min(1, "must not be empty").optional().nullable(),
  nameAr: z.string().trim().min(1, "must not be empty").optional().nullable(),
  nameEn: z.string().trim().min(1, "must not be empty").optional().nullable(),
  sizeValue: z.union([z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, "must be a decimal number"), z.number().finite()]),
  sizeUnit: z.enum(["G", "KG", "ML", "L", "PIECE", "PACK", "OTHER"]),
  sellingPrice: z.union([z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, "must be a decimal number"), z.number().finite()]),
  costPrice: z.string().trim().regex(/^\d{1,14}(?:\.\d{1,4})?$/).nullish(),
  compareAtPrice: z.union([z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, "must be a decimal number"), z.number().finite()]).optional().nullable(),
  saleEndsAt: z.coerce.date().optional().nullable(),
  stockStatus: z.enum(["IN_STOCK", "OUT_OF_STOCK"]).optional(),
  isActive: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export const updateProductPackageBaseSchema = z.object({
  productId: z.string().trim().min(1, "must not be empty").optional(),
  sku: z.string().trim().min(1, "must not be empty").optional(),
  barcode: z.string().trim().min(1, "must not be empty").optional().nullable(),
  nameAr: z.string().trim().min(1, "must not be empty").optional().nullable(),
  nameEn: z.string().trim().min(1, "must not be empty").optional().nullable(),
  sizeValue: z.union([z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, "must be a decimal number"), z.number().finite()]).optional(),
  sizeUnit: z.enum(["G", "KG", "ML", "L", "PIECE", "PACK", "OTHER"]).optional(),
  sellingPrice: z.union([z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, "must be a decimal number"), z.number().finite()]).optional(),
  costPrice: z.string().trim().regex(/^\d{1,14}(?:\.\d{1,4})?$/).nullish(),
  compareAtPrice: z.union([z.string().trim().regex(/^-?\d+(?:\.\d+)?$/, "must be a decimal number"), z.number().finite()]).optional().nullable(),
  saleEndsAt: z.coerce.date().optional().nullable(),
  stockStatus: z.enum(["IN_STOCK", "OUT_OF_STOCK"]).optional(),
  isActive: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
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

export const refineProductPackageValues = <T extends {
  sellingPrice?: unknown;
  sizeValue?: unknown;
  compareAtPrice?: unknown;
}>(value: T, ctx: z.RefinementCtx): void => {
  const sellingPrice = decimalToNumber(value.sellingPrice);
  const sizeValue = decimalToNumber(value.sizeValue);
  const compareAtPrice = decimalToNumber(value.compareAtPrice);

  if (sellingPrice !== null && sellingPrice < 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["sellingPrice"],
      message: "sellingPrice must be greater than or equal to 0",
    });
  }

  if (sizeValue !== null && sizeValue <= 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["sizeValue"],
      message: "sizeValue must be greater than 0",
    });
  }

  if (
    compareAtPrice !== null &&
    sellingPrice !== null &&
    compareAtPrice <= sellingPrice
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["compareAtPrice"],
      message: "compareAtPrice must be greater than sellingPrice",
    });
  }
};

export const createProductPackageSchema = createProductPackageBaseSchema.superRefine(refineProductPackageValues);

export const updateProductPackageSchema = updateProductPackageBaseSchema;

export const productPackageIdParamSchema = z.object({
  id: z.string("id is required").trim().min(1, "id is required"),
});

export const listProductPackageQuerySchema = z.object({
  q: z.string().trim().min(1).max(200).optional(),
  productId: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(["id", "productId", "sku", "barcode", "nameAr", "nameEn", "sizeValue", "sizeUnit", "sellingPrice", "compareAtPrice", "saleEndsAt", "stockStatus", "isActive", "isPublished", "sortOrder", "createdAt", "updatedAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type ICreateProductPackageInput = z.infer<typeof createProductPackageSchema>;
export type IUpdateProductPackageInput = z.infer<typeof updateProductPackageSchema>;
export type IProductPackageIdParam = z.infer<typeof productPackageIdParamSchema>;
export type IListProductPackageQuery = z.infer<typeof listProductPackageQuerySchema>;
