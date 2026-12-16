import { z } from "zod";

export const egyptLocationSchema = z
  .object({
    id: z.string().min(1),
    parentId: z.string().min(1).nullable(),
    type: z.enum(["governorate", "district", "shiyakha"]),
    nameAr: z.string().min(1),
    nameEn: z.string().min(1),
    slug: z.string().nullable(),
  })
  .strict();

export const egyptLocationsPayloadSchema = z
  .object({
    dataset: z
      .object({
        key: z.string().min(1),
        name: z.string().min(1),
        source: z
          .object({
            name: z.string().min(1),
            url: z.string().url(),
            license: z.string().min(1),
            licenseUrl: z.string().url(),
            updatedAt: z.string().min(1),
          })
          .strict(),
        counts: z
          .object({
            governorate: z.number().int().positive(),
            district: z.number().int().positive(),
            shiyakha: z.number().int().positive(),
          })
          .strict(),
      })
      .strict(),
    locations: z.array(egyptLocationSchema).min(1),
  })
  .strict();

export const egyptLocationsEnvelopeSchema = z.object({
  success: z.literal(true),
  data: egyptLocationsPayloadSchema,
});
