"use client";

import { useRef, useState } from "react";
import type { IUploadSignature } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { uploadToCloudinary } from "@/lib/cloudinaryUpload";
import { adminUploadSignatureSchema, type TAdminUploadKind } from "@/validation/adminUploadSign";

interface IArgs {
  kind: TAdminUploadKind;
  onUploaded: (url: string) => void;
}

export const useSignedImageUpload = ({ kind, onUploaded }: IArgs) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  const upload = async (file: File) => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setIsUploading(true);
    try {
      const sign = await requestAdmin<IUploadSignature>({
        url: "/api/admin/uploads/sign",
        method: "POST",
        body: { kind },
        schema: adminUploadSignatureSchema,
      });
      if ("error" in sign) {
        setError(resolveAdminErrorKey(sign.error, "dashboard.upload.uploadFailed"));
        return;
      }
      const result = await uploadToCloudinary({ file, signature: sign.data.data });
      if (!result.ok) {
        setError(result.code === "FILE_TOO_LARGE" ? "dashboard.upload.fileTooLarge"
          : result.code === "INVALID_FORMAT" ? "dashboard.upload.invalidFormat" : "dashboard.upload.uploadFailed");
        return;
      }
      onUploaded(result.secureUrl);
    } catch {
      setError("dashboard.upload.uploadFailed");
    } finally {
      busy.current = false;
      setIsUploading(false);
    }
  };

  return { upload, isUploading, error };
};
