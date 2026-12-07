"use client";

import { memo, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { CheckCircle2, Upload, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { IAdminProductImage } from "@/interface";
import { useImageUpload } from "@/hooks/useImageUpload";
import { cn } from "@/lib/utils";
import type { IImagesContentLabels } from "./ImagesContent";

interface IProps {
  productId: string;
  images: IAdminProductImage[];
  replaceImageId?: string | null;
  onReplaceDone?: () => void;
  labels: IImagesContentLabels;
}

const statusLabel = (status: string, labels: IImagesContentLabels): string => {
  const map: Record<string, string> = { queued: labels.statusQueued, signing: labels.statusSigning, uploading: labels.statusUploading, saving: labels.statusSaving, done: labels.statusDone, error: labels.statusError };
  return map[status] ?? status;
};

const ImageUploader = ({ productId, images, replaceImageId, onReplaceDone, labels }: IProps) => {
  const tRoot = useTranslations();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const { items, enqueue, retry, dismiss } = useImageUpload({ productId, existing: images, replaceImageId, onReplaceDone });

  const onFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    enqueue(files);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-3">
      {replaceImageId ? <p role="status" className="rounded-md border border-accent/30 bg-accent/10 p-3 text-sm text-ink">{labels.replace}</p> : null}
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); onFiles(e.dataTransfer.files); }}
        className={cn(
          "rounded-md border-2 border-dashed p-5 text-center transition-[border-color,background-color,transform,box-shadow] duration-200 ease-out motion-reduce:transition-none",
          drag ? "scale-[1.01] border-primary bg-primary/5 shadow-rest" : "border-ink/15 bg-surface",
        )}
      >
        <Upload aria-hidden="true" className={cn("mx-auto size-8 text-ink-soft transition-transform duration-200 ease-out motion-reduce:transition-none", drag && "-translate-y-0.5 text-primary")} />
        <p className="mt-2 text-sm font-medium text-ink">{labels.dropHint}</p>
        <p className="mt-1 text-xs text-ink-soft">{labels.dropHintFormats}</p>
        <div className="mt-3">
          <input ref={inputRef} id={inputId} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple className="sr-only" onChange={(e) => onFiles(e.target.files)} />
          <label htmlFor={inputId} className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-sm bg-primary px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{labels.add}</label>
        </div>
      </div>

      {items.length > 0 ? (
        <ul className="space-y-2" aria-label={labels.progressLabel}>
          {items.map((item) => {
            const hasError = item.status === "error" || Boolean(item.error);
            const isDone = item.status === "done" && !item.error;
            return (
              <li key={item.id} className={cn("rounded-md border bg-surface p-3 transition-[border-color,background-color,opacity] duration-200 ease-out motion-reduce:transition-none", hasError ? "border-danger/30 bg-danger/5" : isDone ? "border-success/30 bg-success/5" : "border-ink/10")}>
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <Image src={item.previewUrl} alt="" width={56} height={56} unoptimized className="size-14 rounded-sm object-cover" />
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-1 -end-1 grid size-6 place-items-center rounded-full border border-surface bg-paper text-[9px] font-semibold tabular-nums text-ink shadow-rest"
                      style={{ background: `conic-gradient(var(--color-primary) ${item.progress * 3.6}deg, var(--color-surface-2) 0deg)` }}
                    >
                      <span className="grid size-4 place-items-center rounded-full bg-paper">{isDone ? <CheckCircle2 className="size-3 text-success" /> : hasError ? <XCircle className="size-3 text-danger" /> : item.progress}</span>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">{item.file.name}</p>
                    <p className={cn("flex items-center gap-1 text-xs transition-colors duration-150", hasError ? "text-danger" : isDone ? "text-success" : "text-ink-soft")} aria-live="polite">
                      {isDone ? <CheckCircle2 aria-hidden="true" className="size-3.5" /> : null}
                      {hasError ? <XCircle aria-hidden="true" className="size-3.5" /> : null}
                      <span>{item.error ? tRoot(item.error) : statusLabel(item.status, labels)}</span>
                    </p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-label={labels.progressLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.progress}>
                      <div className={cn("h-full transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none", hasError ? "bg-danger" : isDone ? "bg-success" : "bg-primary")} style={{ width: `${item.progress}%` }} />
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {item.status === "error" && item.secureUrl ? <Button type="button" variant="soft" size="sm" className="min-h-11" onClick={() => retry(item.id)}>{labels.retry}</Button> : null}
                    {item.status === "error" ? <Button type="button" variant="ghost" size="sm" className="min-h-11" onClick={() => dismiss(item.id)}>{labels.cancel}</Button> : null}
                    {item.status === "done" ? <Button type="button" variant="ghost" size="sm" className="min-h-11" onClick={() => dismiss(item.id)}>{labels.saved}</Button> : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
};

export default memo(ImageUploader);
