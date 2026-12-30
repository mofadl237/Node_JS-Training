import { z } from "zod";

export const ADMIN_UPLOAD_KINDS = ["product", "category", "payment-qr"] as const;

export const adminUploadSignSchema = z
  .object({
    kind: z.enum(ADMIN_UPLOAD_KINDS),
    fingerprint: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  })
  .strict();

const CLOUDINARY_UPLOAD_URL_PATTERN =
  /^https:\/\/api\.cloudinary\.com\/v1_1\/[A-Za-z0-9_-]+\/image\/upload$/;

export const adminUploadSignatureSchema = z.object({
  publicId: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  cloudName: z.string().min(1),
  apiKey: z.string().min(1),
  timestamp: z.number().int(),
  signature: z.string().min(1),
  folder: z.string().min(1),
  allowedFormats: z.string().min(1),
  uploadUrl: z
    .string()
    .url()
    .refine((value) => CLOUDINARY_UPLOAD_URL_PATTERN.test(value), "invalid upload URL"),
});

export type TAdminUploadKind = (typeof ADMIN_UPLOAD_KINDS)[number];
export type TAdminUploadSignForm = z.infer<typeof adminUploadSignSchema>;
