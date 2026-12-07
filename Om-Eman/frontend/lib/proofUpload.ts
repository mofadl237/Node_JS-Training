"use client";

import type { IUploadSignature } from "@/interface";
import {
  uploadToCloudinary,
  type TCloudinaryUploadErrorCode,
} from "./cloudinaryUpload";

export interface IProofUploadInput {
  file: File;
  signature: IUploadSignature;
}

export type TProofUploadResult =
  | { ok: true; secureUrl: string }
  | { ok: false; errorKey: string };

const PROOF_ERROR_KEYS: Record<TCloudinaryUploadErrorCode, string> = {
  INVALID_FORMAT: "payment.errors.invalidFormat",
  FILE_TOO_LARGE: "payment.errors.fileTooLarge",
  INVALID_UPLOAD_URL: "payment.errors.uploadFailed",
  UPLOAD_FAILED: "payment.errors.uploadFailed",
  NETWORK_ERROR: "payment.errors.networkUnclear",
};

export const uploadProofImage = async ({
  file,
  signature,
}: IProofUploadInput): Promise<TProofUploadResult> => {
  const result = await uploadToCloudinary({ file, signature });
  if (result.ok) return result;
  return { ok: false, errorKey: PROOF_ERROR_KEYS[result.code] };
};
