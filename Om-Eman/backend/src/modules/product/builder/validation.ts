import { z } from "zod";
import { cloudinaryUrlSchema } from "../../../shared/cloudinary-url.js";
import { createProductPackageBaseSchema } from "../../productPackage/validation.js";

const id = z.string().trim().min(1).max(64);
const decimal = z.string().regex(/^\d{1,14}(?:\.\d{1,4})?$/);
const positive = decimal.refine(value => /[1-9]/.test(value));
const identity = {
  nameAr: z.string().trim().min(1).max(200), descriptionAr: z.string().trim().max(4000),
  nameEn: z.string().trim().max(200).optional(), descriptionEn: z.string().trim().max(4000).optional(),
  primarySubcategoryId: id, images: z.array(cloudinaryUrlSchema).max(10),
  publish: z.boolean(), slug: z.string().max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
};
const parts = z.array(z.strictObject({
  id, quantity: positive, missingCost: decimal.optional(),
})).min(1).max(100).refine(rows => new Set(rows.map(row => row.id)).size === rows.length);

const extra = z.strictObject({ sizeValue: positive, sizeUnit: createProductPackageBaseSchema.shape.sizeUnit,
  sellingPrice: positive, costPrice: decimal.optional(), compareAtPrice: positive.optional() });
const second = z.strictObject({ sellingPrice: positive, parts }).optional();
export const buildSchema = z.discriminatedUnion("mode", [
  z.strictObject({ ...identity, mode: z.literal("product"), sellingPrice: positive,
    sku: z.string().trim().min(1).max(100).optional(), extras: z.array(extra).max(19).optional(),
    costPrice: decimal.optional(), compareAtPrice: positive.optional(),
    sizeValue: positive, sizeUnit: createProductPackageBaseSchema.shape.sizeUnit }),
  z.strictObject({ ...identity, mode: z.literal("bundle"), sellingPrice: positive, parts, second }),
  z.strictObject({ mode: z.literal("edit"), bundleId: id, sellingPrice: positive, parts, second }),
]);
export const partsQuery = z.strictObject({ q: z.string().trim().max(100).optional(), bundleId: id.optional() });
export type IBuild = z.infer<typeof buildSchema>;
export type IPartsQuery = z.infer<typeof partsQuery>;
