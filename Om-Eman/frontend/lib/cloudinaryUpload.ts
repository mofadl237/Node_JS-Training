"use client";

import { z } from "zod";
import type { IUploadSignature } from "@/interface";

export const MAX_UPLOAD_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const MIME_TYPES_BY_FORMAT: Record<string, readonly string[]> = {
  jpg: ["image/jpeg", "image/jpg"],
  jpeg: ["image/jpeg", "image/jpg"],
  png: ["image/png"],
  webp: ["image/webp"],
};

export interface IUploadFileLike {
  name: string;
  type: string;
  size: number;
}

export type TCloudinaryUploadErrorCode =
  | "INVALID_FORMAT"
  | "FILE_TOO_LARGE"
  | "INVALID_UPLOAD_URL"
  | "UPLOAD_FAILED"
  | "NETWORK_ERROR";

export type TCloudinaryUploadResult =
  | { ok: true; secureUrl: string }
  | { ok: false; code: TCloudinaryUploadErrorCode };

export interface ICloudinaryUploadInput {
  file: File;
  signature: IUploadSignature;
  onProgress?: (percent: number) => void;
}

const cloudinaryUploadResponseSchema = z.object({
  secure_url: z
    .string()
    .url()
    .refine((value) => value.startsWith("https://res.cloudinary.com/"), "invalid secure URL"),
});

const getFileExtension = (name: string): string => {
  const parts = name.split(".");
  return parts.length > 1 ? (parts.pop() ?? "").toLowerCase() : "";
};

export const validateCloudinaryFile = (
  file: IUploadFileLike,
  allowedFormats: string,
): TCloudinaryUploadErrorCode | null => {
  const extension = getFileExtension(file.name);
  const formats = allowedFormats
    .split(",")
    .map((format) => format.trim().toLowerCase())
    .filter(Boolean);

  if (!extension || !formats.includes(extension)) return "INVALID_FORMAT";
  if (!MIME_TYPES_BY_FORMAT[extension]?.includes(file.type)) return "INVALID_FORMAT";
  if (file.size === 0) return "INVALID_FORMAT";
  if (file.size > MAX_UPLOAD_FILE_SIZE_BYTES) return "FILE_TOO_LARGE";
  return null;
};

export const isValidCloudinaryUploadUrl = (signature: IUploadSignature): boolean =>
  signature.uploadUrl ===
  `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`;

export const buildCloudinaryFormData = (
  file: File,
  signature: IUploadSignature,
): FormData => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signature.apiKey);
  formData.append("timestamp", String(signature.timestamp));
  formData.append("signature", signature.signature);
  formData.append("folder", signature.folder);
  if (signature.publicId) {
    formData.append("public_id", signature.publicId);
    formData.append("overwrite", "false");
  }
  formData.append("allowed_formats", signature.allowedFormats);
  return formData;
};

export const parseCloudinaryUploadResponse = (payload: unknown): string | null => {
  const parsed = cloudinaryUploadResponseSchema.safeParse(payload);
  return parsed.success ? parsed.data.secure_url : null;
};

export const uploadToCloudinary = async ({
  file,
  signature,
  onProgress,
}: ICloudinaryUploadInput): Promise<TCloudinaryUploadResult> => {
  const validationError = validateCloudinaryFile(file, signature.allowedFormats);
  if (validationError) return { ok: false, code: validationError };
  if (!isValidCloudinaryUploadUrl(signature)) {
    return { ok: false, code: "INVALID_UPLOAD_URL" };
  }
  if (typeof XMLHttpRequest === "undefined") {
    return { ok: false, code: "NETWORK_ERROR" };
  }

  const formData = buildCloudinaryFormData(file, signature);

  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", signature.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !onProgress) return;
      onProgress(Math.round((event.loaded / event.total) * 100));
    };

    xhr.onload = () => {
      let payload: unknown = null;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = null;
      }
      const secureUrl = parseCloudinaryUploadResponse(payload);
      if (xhr.status >= 200 && xhr.status < 300 && secureUrl) {
        resolve({ ok: true, secureUrl });
        return;
      }
      resolve({ ok: false, code: "UPLOAD_FAILED" });
    };

    xhr.onerror = () => resolve({ ok: false, code: "NETWORK_ERROR" });
    xhr.onabort = () => resolve({ ok: false, code: "NETWORK_ERROR" });
    xhr.send(formData);
  });
};
