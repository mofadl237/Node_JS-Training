import { z } from "zod";

// Which Cloudinary folder the asset belongs to. The folder is decided on the
// SERVER from this key - the frontend never picks paths.
export const UPLOAD_KINDS = ["product", "category", "banner", "payment-qr"] as const;
export type TUploadKind = (typeof UPLOAD_KINDS)[number];

export const uploadSignSchema = z.object({
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  kind: z.enum(UPLOAD_KINDS, {
    message: "kind must be product, category, banner or payment-qr",
  }),
});

export const proofSignSchema = z.object({
  orderId: z.string().min(1, "orderId is required"),
  // The tracking token proves the requester owns the order (same rule as the
  // proof upload itself).
  trackingToken: z
    .string()
    .regex(/^[A-Za-z0-9_-]{43,64}$/, "tracking token is invalid"),
});

export type IUploadSignInput = z.infer<typeof uploadSignSchema>;
export type IProofSignInput = z.infer<typeof proofSignSchema>;

export interface IUploadSignature {
  publicId?: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
  // The browser POSTs the file here directly - the backend never touches it.
  uploadUrl: string;
}

export const uploadSignatureSchema = z.object({
  publicId: z.string().optional(),
  cloudName: z.string().min(1), apiKey: z.string().min(1), timestamp: z.number().int(),
  signature: z.string().min(1), folder: z.string().min(1), allowedFormats: z.string().min(1), uploadUrl: z.url(),
});
