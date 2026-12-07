"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import type { IAdminProductImage } from "@/interface";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { useUpdateProductImageMutation } from "@/store/dashboardImageEndpoints";
import type { IImagesContentLabels } from "./ImagesContent";

interface IProps {
  image: IAdminProductImage;
  labels: IImagesContentLabels;
  onClose: () => void;
}

const ImageEditDialog = ({ image, labels, onClose }: IProps) => {
  const tRoot = useTranslations();
  const router = useRouter();
  const [altAr, setAltAr] = useState(image.altAr ?? "");
  const [altEn, setAltEn] = useState(image.altEn ?? "");
  const [updateImage, { isLoading }] = useUpdateProductImageMutation();
  const titleId = useId();

  const onSave = async () => {
    const result = await updateImage({
      id: image.id,
      body: { altAr: altAr.trim() || null, altEn: altEn.trim() || null },
    });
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
          <h2 id={titleId} className="font-display text-xl text-ink">{labels.edit}</h2>
          <p className="mt-2 text-sm text-ink-soft">{labels.altHelp}</p>
          <label className="mt-4 block text-sm font-medium text-ink">{labels.altAr}
            <input dir="rtl" value={altAr} onChange={(e) => setAltAr(e.target.value)} className="mt-1 min-h-11 w-full rounded-sm border border-ink/20 bg-paper px-3 text-ink" />
          </label>
          <label className="mt-3 block text-sm font-medium text-ink">{labels.altEn}
            <input dir="ltr" value={altEn} onChange={(e) => setAltEn(e.target.value)} className="mt-1 min-h-11 w-full rounded-sm border border-ink/20 bg-paper px-3 text-ink" />
          </label>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="soft" onClick={onClose} disabled={isLoading}>{labels.cancel}</Button>
            <Button variant="primary" onClick={() => void onSave()} isLoading={isLoading}>{labels.save}</Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ImageEditDialog;
