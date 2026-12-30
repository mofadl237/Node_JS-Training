import { requestAdmin } from "./adminClientFetch";
import { MAX_UPLOAD_FILE_SIZE_BYTES, uploadToCloudinary, type TCloudinaryUploadResult } from "./cloudinaryUpload";
import { adminUploadSignatureSchema } from "@/validation/adminUploadSign";

export async function uploadCatalogFile(file: File, scope: string, onProgress = (_percent: number) => {}): Promise<TCloudinaryUploadResult> {
  if (file.size > MAX_UPLOAD_FILE_SIZE_BYTES) return { ok: false, code: "FILE_TOO_LARGE" };
  const bytes = await new Blob([scope, ":", file]).arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const fingerprint = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  const sign = await requestAdmin({ url: "/api/admin/uploads/sign", method: "POST",
    body: { kind: "product", fingerprint }, schema: adminUploadSignatureSchema });
  if ("error" in sign || sign.data.data.publicId !== fingerprint) throw new Error("Upload signing failed");
  onProgress(0);
  return uploadToCloudinary({ file, signature: sign.data.data, onProgress });
}
