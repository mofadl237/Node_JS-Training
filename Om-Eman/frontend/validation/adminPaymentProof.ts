import { z } from "zod";

const PROOF_IMAGE_PATTERN = /^https:\/\/res\.cloudinary\.com\/[a-z\d_-]+\/image\/upload\/(?:v\d+\/)?om-eman\/proofs\/[a-f\d]{64}\/[\w-]{1,128}\.(?:jpe?g|png|webp)$/i;

export const adminPaymentProofUrlSchema = z.string().max(500).regex(PROOF_IMAGE_PATTERN);
