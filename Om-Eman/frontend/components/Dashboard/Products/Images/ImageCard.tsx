"use client";

import { memo } from "react";
import { ArrowDown, ArrowUp, Pencil, Star, Trash2, Upload } from "lucide-react";
import { StoreImage } from "@/components/shared/StoreImage";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { IAdminProductImage } from "@/interface";
import { cn } from "@/lib/utils";
import type { IImagesContentLabels } from "./ImagesContent";

interface IProps {
  image: IAdminProductImage;
  index: number;
  total: number;
  canEdit: boolean;
  isDemo: boolean;
  busy: boolean;
  moving: boolean;
  labels: IImagesContentLabels;
  onMakePrimary: (id: string) => void;
  onMove: (id: string, dir: "up" | "down") => void;
  onEdit: (image: IAdminProductImage) => void;
  onDelete: (image: IAdminProductImage) => void;
  onReplace: (image: IAdminProductImage) => void;
}

const ImageCard = ({ image, index, total, canEdit, isDemo, busy, moving, labels, onMakePrimary, onMove, onEdit, onDelete, onReplace }: IProps) => (
  <article
    className={cn(
      "overflow-hidden rounded-md border border-ink/10 bg-surface motion-safe:animate-fade-up motion-reduce:animation-none",
      "transition-[box-shadow,border-color,transform,opacity] duration-200 ease-out motion-reduce:transition-none",
      busy ? "opacity-80" : "hover:-translate-y-0.5 hover:shadow-rest",
      moving && "border-primary/30 ring-1 ring-primary/20",
    )}
    style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
  >
    <div className="relative aspect-square bg-surface-2">
      <StoreImage src={image.url} alt={image.altEn || image.altAr || "Product image"} sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-300 ease-out motion-reduce:transition-none" />
      <div className="absolute start-2 top-2 flex flex-wrap gap-1">
        {image.isPrimary ? <Badge variant="primary"><Star aria-hidden="true" className="me-1 size-3" />{labels.primary}</Badge> : null}
        {isDemo ? <Badge variant="accent">{labels.demo}</Badge> : null}
      </div>
    </div>
    <div className="space-y-3 p-3">
      <p className="min-h-5 truncate text-sm text-ink-soft" dir="auto">{image.altAr || image.altEn || "—"}</p>
      {canEdit ? (
        <div className="flex flex-wrap gap-2">
          {!image.isPrimary ? (
            <Button type="button" variant="soft" size="sm" className="min-h-11" disabled={busy} onClick={() => onMakePrimary(image.id)} aria-label={`${labels.makePrimary}: ${image.id}`}>
              <Star aria-hidden="true" className="size-4" />
            </Button>
          ) : null}
          <Button type="button" variant="ghost" size="sm" className="min-h-11" disabled={busy || index === 0} aria-label={labels.moveUp} onClick={() => onMove(image.id, "up")}>
            <ArrowUp aria-hidden="true" className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="sm" className="min-h-11" disabled={busy || index === total - 1} aria-label={labels.moveDown} onClick={() => onMove(image.id, "down")}>
            <ArrowDown aria-hidden="true" className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="sm" className="min-h-11" disabled={busy} onClick={() => onEdit(image)} aria-label={labels.edit}>
            <Pencil aria-hidden="true" className="size-4" />
          </Button>
          {isDemo ? (
            <Button type="button" variant="ghost" size="sm" className="min-h-11" disabled={busy} onClick={() => onReplace(image)} aria-label={labels.replace}>
              <Upload aria-hidden="true" className="size-4" />
            </Button>
          ) : null}
          <Button type="button" variant="ghost" size="sm" className="min-h-11 text-danger" disabled={busy} onClick={() => onDelete(image)} aria-label={labels.delete}>
            <Trash2 aria-hidden="true" className="size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  </article>
);

export default memo(ImageCard);
