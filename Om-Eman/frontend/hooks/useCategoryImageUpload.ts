"use client";

import { useState } from "react";
import type { IUploadSignature } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { uploadToCloudinary } from "@/lib/cloudinaryUpload";
import { adminUploadSignatureSchema } from "@/validation/adminUploadSign";

interface IArgs {
  onUploaded: (url: string) => void;
}

export const useCategoryImageUpload = ({ onUploaded }: IArgs) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setError(null);
    setIsUploading(true);
    const sign = await requestAdmin<IUploadSignature>({
      url: "/api/admin/uploads/sign",
      method: "POST",
      body: { kind: "category" },
      schema: adminUploadSignatureSchema,
    });
    if ("error" in sign) {
      setError(resolveAdminErrorKey(sign.error, "dashboard.products.errorUnexpected"));
      setIsUploading(false);
      return;
    }
    const up = await uploadToCloudinary({ file, signature: sign.data.data });
    setIsUploading(false);
    if (!up.ok) {
      const key = up.code === "FILE_TOO_LARGE" ? "dashboard.upload.fileTooLarge" : up.code === "INVALID_FORMAT" ? "dashboard.upload.invalidFormat" : "dashboard.upload.uploadFailed";
      setError(key);
      return;
    }
    onUploaded(up.secureUrl);
  };

  return { upload, isUploading, error };
};
