"use client";

import { useRef, useState, type TouchEvent } from "react";
import { useTranslations } from "next-intl";
import { StoreImage } from "@/components/shared/StoreImage";
import { pickLocalized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import type { IStorefrontImage } from "@/interface";

interface IProps {
  images: IStorefrontImage[];
  locale: string;
  name: string;
  fallbackLabel: string;
}

const SIZES = "(min-width: 1152px) 540px, (min-width: 1024px) 50vw, 100vw";

export const ProductGallery = ({ images, locale, name, fallbackLabel }: IProps) => {
  const t = useTranslations("productDetail");
  const [selected, setSelected] = useState(0);
  const thumbnails = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const ordered = [...images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const current = ordered[selected] ?? ordered[0];
  const hasChoices = ordered.length > 1;

  const select = (index: number) => {
    setSelected(index);
    const strip = thumbnails.current;
    const item = strip?.children[index];
    if (!strip || !item) return;
    const rect = item.getBoundingClientRect();
    const track = strip.getBoundingClientRect();
    strip.scrollBy({ left: rect.left - track.left + (rect.width - track.width) / 2 });
  };

  const onSwipe = (event: TouchEvent) => {
    const origin = start.current;
    start.current = null;
    if (!origin || !hasChoices) return;
    const touch = event.changedTouches[0];
    const distance = touch.clientX - origin.x;
    if (Math.abs(distance) < 44 || Math.abs(distance) < Math.abs(touch.clientY - origin.y)) return;
    const step = (distance > 0) === (locale === "ar") ? 1 : -1;
    select((selected + step + ordered.length) % ordered.length);
  };

  return (
    <div className="min-w-0 space-y-3 lg:sticky lg:top-24">
      <div
        className="relative aspect-square max-h-[58svh] w-full touch-pan-y touch-pinch-zoom overflow-hidden rounded-xl bg-surface shadow-rest ring-1 ring-ink/10"
        onTouchStart={({ touches }) => {
          start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchEnd={onSwipe}
      >
        <div key={current?.url} className="absolute inset-0 motion-safe:animate-fade-up">
          <StoreImage
            src={current?.url ?? null}
            alt={current ? pickLocalized(locale, current.altAr, current.altEn) ?? name : fallbackLabel}
            sizes={SIZES}
            className="object-contain"
            fallbackLabel={fallbackLabel}
            preload={selected === 0}
          />
        </div>
        {hasChoices ? (
          <span dir="ltr" aria-live="polite" className="absolute bottom-3 end-3 rounded-full bg-paper/90 px-3 py-1 text-xs font-semibold tabular-nums text-ink shadow-rest">
            {selected + 1} / {ordered.length}
          </span>
        ) : null}
      </div>
      {hasChoices ? (
        <div
          ref={thumbnails}
          role="group"
          aria-label={t("gallery")}
          className="flex snap-x gap-2 overflow-x-auto p-1 [scrollbar-width:thin] motion-safe:scroll-smooth sm:gap-3"
        >
          {ordered.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => select(index)}
              aria-label={t("showImage", { index: index + 1, name })}
              aria-pressed={selected === index}
              className={cn(
                "relative size-16 shrink-0 cursor-pointer snap-center overflow-hidden rounded-md bg-surface transition-all duration-300 focus-visible:outline-2 focus-visible:outline-primary sm:size-20",
                selected === index ? "ring-2 ring-primary ring-offset-2 ring-offset-paper" : "opacity-50 hover:opacity-100 focus-visible:opacity-100 motion-safe:hover:-translate-y-0.5",
              )}
            >
              <StoreImage src={image.url} alt="" sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};
