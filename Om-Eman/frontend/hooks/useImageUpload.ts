"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import type { IAdminProductImage, IUploadSignature } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { uploadToCloudinary } from "@/lib/cloudinaryUpload";
import { adminUploadSignatureSchema } from "@/validation/adminUploadSign";
import { useCreateProductImageMutation, useDeleteProductImageMutation, useSetPrimaryProductImageMutation } from "@/store/dashboardImageEndpoints";

export type TUploadStatus = "queued" | "signing" | "uploading" | "saving" | "done" | "error";

export interface IUploadItem {
  id: string;
  file: File;
  previewUrl: string;
  status: TUploadStatus;
  progress: number;
  secureUrl?: string;
  error?: string;
}

interface IArgs {
  productId: string;
  existing: IAdminProductImage[];
  replaceImageId?: string | null;
  onReplaceDone?: () => void;
}

const MAX_CONCURRENT = 2;

export const useImageUpload = ({ productId, existing, replaceImageId, onReplaceDone }: IArgs) => {
  const router = useRouter();
  const [items, setItems] = useState<IUploadItem[]>([]);
  const [createImage] = useCreateProductImageMutation();
  const [deleteImage] = useDeleteProductImageMutation();
  const [setPrimaryImage] = useSetPrimaryProductImageMutation();
  const itemsRef = useRef<IUploadItem[]>([]);
  const activeRef = useRef(0);
  const replacedRef = useRef(false);

  useEffect(() => { itemsRef.current = items; }, [items]);
  useEffect(() => () => { itemsRef.current.forEach((i) => URL.revokeObjectURL(i.previewUrl)); }, []);

  const update = useCallback((id: string, patch: Partial<IUploadItem>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);

  const runSave = useCallback(async (item: IUploadItem) => {
    update(item.id, { status: "saving", error: undefined });
    const hasDone = itemsRef.current.some((i) => i.id !== item.id && i.status === "done");
    const replacingPrimary = replaceImageId
      ? existing.some((img) => img.id === replaceImageId && img.isPrimary)
      : false;
    const maxSort = existing.reduce((m, img) => Math.max(m, img.sortOrder), -1);
    const sortOrder = replaceImageId ? (existing.find((img) => img.id === replaceImageId)?.sortOrder ?? maxSort + 1) : maxSort + 1;
    const isFirst = !replaceImageId && existing.length === 0 && !hasDone;
    const body = { productId, url: item.secureUrl as string, sortOrder, isPrimary: isFirst };
    const result = await createImage({ body });
    if ("error" in result) {
      update(item.id, { status: "error", error: resolveAdminErrorKey(result.error, "dashboard.products.errorUnexpected") });
      return;
    }
    if (replaceImageId && !replacedRef.current) {
      const newId = (result as { data?: { data?: { id?: string } } }).data?.data?.id;
      if (replacingPrimary) {
        if (!newId) {
          update(item.id, { status: "error", error: "dashboard.products.errorUnexpected" });
          return;
        }
        const primaryResult = await setPrimaryImage({ id: newId });
        if ("error" in primaryResult) {
          update(item.id, { status: "error", error: resolveAdminErrorKey(primaryResult.error, "dashboard.products.errorUnexpected") });
          return;
        }
      }
      replacedRef.current = true;
      const deleteResult = await deleteImage({ id: replaceImageId });
      onReplaceDone?.();
      if ("error" in deleteResult) {
        update(item.id, { status: "done", progress: 100, error: "dashboard.images.replaceDeleteFailed" });
        router.refresh();
        return;
      }
    }
    update(item.id, { status: "done", progress: 100 });
    router.refresh();
  }, [createImage, deleteImage, existing, onReplaceDone, productId, replaceImageId, router, setPrimaryImage, update]);

  const runOne = useCallback(async (item: IUploadItem) => {
    activeRef.current += 1;
    try {
      if (!item.secureUrl) {
        update(item.id, { status: "signing", error: undefined, progress: 0 });
        const sign = await requestAdmin<IUploadSignature>({ url: "/api/admin/uploads/sign", method: "POST", body: { kind: "product" }, schema: adminUploadSignatureSchema });
        if ("error" in sign) {
          update(item.id, { status: "error", error: resolveAdminErrorKey(sign.error, "dashboard.products.errorUnexpected") });
          return;
        }
        update(item.id, { status: "uploading" });
        const up = await uploadToCloudinary({ file: item.file, signature: sign.data.data, onProgress: (percent) => update(item.id, { progress: percent }) });
        if (!up.ok) {
          const key = up.code === "FILE_TOO_LARGE" ? "dashboard.upload.fileTooLarge" : up.code === "INVALID_FORMAT" ? "dashboard.upload.invalidFormat" : "dashboard.upload.uploadFailed";
          update(item.id, { status: "error", error: key });
          return;
        }
        const next = { ...item, secureUrl: up.secureUrl, status: "saving" as const, progress: 100 };
        update(item.id, { secureUrl: up.secureUrl, progress: 100 });
        await runSave(next);
        return;
      }
      await runSave(item);
    } finally {
      activeRef.current -= 1;
      const next = itemsRef.current.find((i) => i.status === "queued");
      if (next) void runOne(next);
    }
  }, [runSave, update]);

  const enqueue = useCallback((files: FileList | File[]) => {
    replacedRef.current = false;
    const next: IUploadItem[] = Array.from(files).map((file) => ({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, file, previewUrl: URL.createObjectURL(file), status: "queued" as const, progress: 0 }));
    setItems((prev) => [...prev, ...next]);
    setTimeout(() => { for (const item of next) { if (activeRef.current < MAX_CONCURRENT) void runOne(item); } }, 0);
  }, [runOne]);

  const retry = useCallback((id: string) => {
    const item = itemsRef.current.find((i) => i.id === id);
    if (!item || item.status !== "error") return;
    update(id, { status: "queued", error: undefined });
    if (activeRef.current < MAX_CONCURRENT) void runOne({ ...item, status: "queued", error: undefined });
  }, [runOne, update]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => { const item = prev.find((i) => i.id === id); if (item) URL.revokeObjectURL(item.previewUrl); return prev.filter((i) => i.id !== id); });
  }, []);

  return { items, enqueue, retry, dismiss };
};
