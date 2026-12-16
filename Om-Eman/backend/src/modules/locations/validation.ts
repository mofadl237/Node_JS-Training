import { z } from "zod";

export const locationTypeSchema = z.enum(["governorate", "district", "shiyakha"]);

export const locationResponseSchema = z.object({
  id: z.string().min(1),
  parentId: z.string().min(1).nullable(),
  type: locationTypeSchema,
  nameAr: z.string().min(1),
  nameEn: z.string().min(1),
  slug: z.string().nullable(),
});

export const locationDatasetCountsSchema = z.object({
  governorate: z.number().int().nonnegative(),
  district: z.number().int().nonnegative(),
  shiyakha: z.number().int().nonnegative(),
});

export const locationDatasetSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  source: z.object({
    name: z.string().min(1),
    url: z.url(),
    license: z.string().min(1),
    licenseUrl: z.url(),
    updatedAt: z.iso.datetime(),
  }),
  counts: locationDatasetCountsSchema,
});

export const locationDatasetPayloadSchema = z.object({
  dataset: locationDatasetSchema,
  locations: z.array(locationResponseSchema),
});

export const locationIdParamSchema = z.object({
  locationId: z.string().min(1),
});
