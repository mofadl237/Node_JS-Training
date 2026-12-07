import { describe, expect, it } from "vitest";
import {
  buildCloudinaryFormData,
  isValidCloudinaryUploadUrl,
  MAX_UPLOAD_FILE_SIZE_BYTES,
  parseCloudinaryUploadResponse,
  uploadToCloudinary,
  validateCloudinaryFile,
} from "@/lib/cloudinaryUpload";
import type { IUploadSignature } from "@/interface";

const signature: IUploadSignature = {
  cloudName: "demo",
  apiKey: "public-key",
  timestamp: 1700000000,
  signature: "signed-value",
  folder: "om-eman/products",
  allowedFormats: "jpg,png,webp",
  uploadUrl: "https://api.cloudinary.com/v1_1/demo/image/upload",
};

const file = (
  name: string,
  type: string,
  size: number,
): { name: string; type: string; size: number } => ({ name, type, size });

describe("cloudinaryUpload", () => {
  it("accepts allowed extensions, MIME types, and sizes", () => {
    expect(validateCloudinaryFile(file("photo.jpg", "image/jpeg", 1024), "jpg,png,webp"))
      .toBeNull();
    expect(validateCloudinaryFile(file("photo.png", "image/png", 1024), "jpg,png,webp"))
      .toBeNull();
    expect(validateCloudinaryFile(file("photo.webp", "image/webp", 1024), "jpg,png,webp"))
      .toBeNull();
  });

  it("rejects bad extensions, MIME mismatches, empty files, and oversized files", () => {
    expect(validateCloudinaryFile(file("photo.gif", "image/gif", 1024), "jpg,png,webp"))
      .toBe("INVALID_FORMAT");
    expect(validateCloudinaryFile(file("photo.jpg", "image/png", 1024), "jpg,png,webp"))
      .toBe("INVALID_FORMAT");
    expect(validateCloudinaryFile(file("photo.jpg", "image/jpeg", 0), "jpg,png,webp"))
      .toBe("INVALID_FORMAT");
    expect(
      validateCloudinaryFile(
        file("photo.jpg", "image/jpeg", MAX_UPLOAD_FILE_SIZE_BYTES + 1),
        "jpg,png,webp",
      ),
    ).toBe("FILE_TOO_LARGE");
  });

  it("validates the exact Cloudinary upload URL", () => {
    expect(isValidCloudinaryUploadUrl(signature)).toBe(true);
    expect(isValidCloudinaryUploadUrl({ ...signature, cloudName: "other" })).toBe(false);
    expect(
      isValidCloudinaryUploadUrl({
        ...signature,
        uploadUrl: "https://api.cloudinary.com/v1_1/demo/raw/upload",
      }),
    ).toBe(false);
  });

  it("builds FormData with only the signed fields", () => {
    const upload = new File([new Uint8Array([1, 2, 3])], "photo.jpg", {
      type: "image/jpeg",
    });
    const formData = buildCloudinaryFormData(upload, signature);
    const uploaded = formData.get("file");

    expect(uploaded).toBeInstanceOf(File);
    if (uploaded instanceof File) expect(uploaded.name).toBe("photo.jpg");
    expect(formData.get("api_key")).toBe("public-key");
    expect(formData.get("timestamp")).toBe("1700000000");
    expect(formData.get("signature")).toBe("signed-value");
    expect(formData.get("folder")).toBe("om-eman/products");
    expect(formData.get("allowed_formats")).toBe("jpg,png,webp");
    expect([...formData.keys()]).toHaveLength(6);
  });

  it("parses only secure Cloudinary upload responses", () => {
    expect(
      parseCloudinaryUploadResponse({
        secure_url: "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg",
      }),
    ).toBe("https://res.cloudinary.com/demo/image/upload/v1/sample.jpg");
    expect(parseCloudinaryUploadResponse({ secure_url: "http://example.com/a.jpg" })).toBeNull();
    expect(parseCloudinaryUploadResponse({ secure_url: "https://example.com/a.jpg" })).toBeNull();
    expect(parseCloudinaryUploadResponse({})).toBeNull();
  });

  it("fails before upload for invalid files and URLs", async () => {
    const invalidFile = await uploadToCloudinary({
      file: new File([new Uint8Array([1])], "photo.gif", { type: "image/gif" }),
      signature,
    });
    const invalidUrl = await uploadToCloudinary({
      file: new File([new Uint8Array([1])], "photo.jpg", { type: "image/jpeg" }),
      signature: { ...signature, uploadUrl: "https://api.cloudinary.com/v1_1/demo/raw/upload" },
    });

    expect(invalidFile).toEqual({ ok: false, code: "INVALID_FORMAT" });
    expect(invalidUrl).toEqual({ ok: false, code: "INVALID_UPLOAD_URL" });
  });
});
