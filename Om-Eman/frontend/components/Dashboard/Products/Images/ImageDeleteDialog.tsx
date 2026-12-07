"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import type { IAdminProductImage } from "@/interface";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { useDeleteProductImageMutation } from "@/store/dashboardImageEndpoints";
import type { IImagesContentLabels } from "./ImagesContent";

interface IProps {
  image: IAdminProductImage;
  labels: IImagesContentLabels;
  onClose: () => void;
}

const ImageDeleteDialog = ({ image, labels, onClose }: IProps) => {
  const tRoot = useTranslations();
  const router = useRouter();
  const [deleteImage, { isLoading }] = useDeleteProductImageMutation();
  const titleId = useId();

  const onConfirm = async () => {
    const result = await deleteImage({ id: image.id });
    if ("error" in result) {
      toast.error(tRoot(resolveAdminErrorKey(result.error, "dashboard.products.errorUnexpected")));
      return;
    }
    toast.success(tRoot("dashboard.products.toasts.productUpdated"));
    router.refresh();
    onClose();
  };

  return (
    <>
      <button type="button" aria-hidden="true" tabIndex={-1} onClick={onClose} className="fixed -inset-4 z-50 cursor-default bg-ink/30" />
      <div className="fixed inset-0 z-60 grid place-items-center overflow-y-auto p-4">
        <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="w-full max-w-md rounded-md border border-ink/10 bg-paper p-5 shadow-floating">
          <h2 id={titleId} className="font-display text-xl text-ink">{labels.deleteTitle}</h2>
          <p className="mt-2 text-sm text-ink-soft">{labels.deleteBody}</p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="soft" onClick={onClose} disabled={isLoading}>{labels.cancel}</Button>
            <Button variant="primary" onClick={() => void onConfirm()} isLoading={isLoading}>{labels.deleteConfirm}</Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ImageDeleteDialog;
