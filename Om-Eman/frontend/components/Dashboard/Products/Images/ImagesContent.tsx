"use client";

import { memo, useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import type { IAdminProductImage } from "@/interface";
import { isCloudinaryImageUrl } from "@/validation/cloudinaryImageUrl";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { useReorderProductImagesMutation, useSetPrimaryProductImageMutation } from "@/store/dashboardImageEndpoints";
import ImageCard from "./ImageCard";
import ImageDeleteDialog from "./ImageDeleteDialog";
import ImageEditDialog from "./ImageEditDialog";
import ImageUploader from "./ImageUploader";
import { useGalleryActions } from "@/hooks/useGalleryActions";
import { Button } from "@/components/ui/Button";

export interface IImagesContentLabels {
  title: string; add: string; emptyTitle: string; emptyBody: string; primary: string; demo: string;
  makePrimary: string; edit: string; delete: string; moveUp: string; moveDown: string; replace: string;
  retry: string; dropHint: string; dropHintFormats: string; uploading: string; saving: string; saved: string; failed: string;
  altAr: string; altEn: string; altHelp: string; save: string; cancel: string;
  deleteTitle: string; deleteBody: string; deleteConfirm: string; readOnly: string; truncated: string; progressLabel: string;
  statusQueued: string; statusSigning: string; statusUploading: string; statusSaving: string; statusDone: string; statusError: string;
}

interface IProps { productId: string; images: IAdminProductImage[]; isTruncated: boolean; canEdit: boolean; labels: IImagesContentLabels; }

const ImagesContent = ({ productId, images, isTruncated, canEdit, labels }: IProps) => {
  const router = useRouter();
  const tRoot = useTranslations();
  const [editing, setEditing] = useState<IAdminProductImage | null>(null);
  const [deleting, setDeleting] = useState<IAdminProductImage | null>(null);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [saving, setBusy] = useState(false);
  const ids = images.map(image => image.id);
  const { working, selected, select, sync, removeSelected } = useGalleryActions(productId, canEdit && !!ids.length, ids);
  const busy = saving || working;
  const [movingId, setMovingId] = useState<string | null>(null);
  const [setPrimary] = useSetPrimaryProductImageMutation();
  const [reorderImages] = useReorderProductImagesMutation();

  const onEdit = useCallback((image: IAdminProductImage) => setEditing(image), []);
  const onDelete = useCallback((image: IAdminProductImage) => setDeleting(image), []);
  const onReplace = useCallback((image: IAdminProductImage) => setReplaceId(image.id), []);

  const onMakePrimary = useCallback(async (id: string) => {
    setBusy(true);
    const result = await setPrimary({ id });
    setBusy(false);
    if ("error" in result) { toast.error(tRoot(resolveAdminErrorKey(result.error, "dashboard.products.errorUnexpected"))); return; }
    toast.success(tRoot("dashboard.products.toasts.productUpdated"));
    router.refresh();
  }, [router, setPrimary, tRoot]);

  const onMove = useCallback(async (id: string, dir: "up" | "down") => {
    const index = images.findIndex((i) => i.id === id);
    const neighbor = dir === "up" ? images[index - 1] : images[index + 1];
    const current = images[index];
    if (!current || !neighbor) return;
    setBusy(true);
    setMovingId(id);
    const result = await reorderImages({ imageIdA: current.id, imageIdB: neighbor.id });
    setBusy(false);
    setMovingId(null);
    if ("error" in result) {
      toast.error(tRoot(resolveAdminErrorKey(result.error, "dashboard.products.errorUnexpected")));
      router.refresh();
      return;
    }
    router.refresh();
  }, [images, reorderImages, router, tRoot]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-ink">{labels.title}</h2>
        {!canEdit ? <p className="text-sm text-ink-soft">{labels.readOnly}</p> : null}
      </div>
      {canEdit ? <ImageUploader productId={productId} images={images} replaceImageId={replaceId} onReplaceDone={() => setReplaceId(null)} labels={labels} /> : null}
      {canEdit && !!ids.length && <div className="flex flex-wrap items-center gap-3">
        <Button variant="soft" disabled={busy} onClick={() => select(selected.length === ids.length ? [] : ids)}>
          {tRoot(selected.length === ids.length ? "gallery.none" : "gallery.all")}
        </Button>
        <Button variant="ghost" disabled={busy} onClick={() => void sync(true)}>{tRoot("gallery.sync")}</Button>
        <Button variant="ghost" className="text-danger" disabled={busy || !selected.length} onClick={removeSelected}>
          {tRoot("gallery.remove", { count: selected.length })}
        </Button>
      </div>}
      {isTruncated ? <p role="note" className="rounded-md border border-ink/10 bg-accent/10 p-3 text-sm text-ink">{labels.truncated}</p> : null}
      {images.length === 0 ? <EmptyState title={labels.emptyTitle} body={labels.emptyBody} /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((image, index) => (
            <div key={image.id} className="rounded-xl p-2 transition-colors has-checked:bg-primary/10">
              {canEdit && <label className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="checkbox" className="size-5 accent-primary" disabled={busy} checked={selected.includes(image.id)}
                  onChange={e => select(e.target.checked ? [...selected, image.id] : selected.filter(id => id !== image.id))} />
                {tRoot("gallery.select", { number: index + 1 })}
              </label>}
              <ImageCard image={image} index={index} total={images.length} canEdit={canEdit} isDemo={!isCloudinaryImageUrl(image.url)} busy={busy} moving={movingId === image.id} labels={labels} onMakePrimary={(id) => void onMakePrimary(id)} onMove={(id, dir) => void onMove(id, dir)} onEdit={onEdit} onDelete={onDelete} onReplace={onReplace} />
            </div>
          ))}
        </div>
      )}
      {editing ? <ImageEditDialog image={editing} labels={labels} onClose={() => setEditing(null)} /> : null}
      {deleting ? <ImageDeleteDialog image={deleting} labels={labels} onClose={() => setDeleting(null)} /> : null}
    </section>
  );
};

export default memo(ImagesContent);
