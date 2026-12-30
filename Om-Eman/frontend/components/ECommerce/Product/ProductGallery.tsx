"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { StoreImage } from "@/components/shared/StoreImage";
import { pickLocalized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import { feedback, primeSound } from "@/lib/storeFeedback";
import type { IStorefrontImage } from "@/interface";

interface IProps {
  images: IStorefrontImage[];
  locale: string;
  name: string;
  fallbackLabel: string;
}

const SIZES = "(min-width: 1152px) 540px, (min-width: 1024px) 50vw, 100vw";
const control = "grid size-11 place-items-center rounded-full bg-paper/90 text-ink shadow-rest transition hover:bg-primary hover:text-on-primary focus-visible:outline-2 focus-visible:outline-primary motion-safe:active:scale-90";

export const ProductGallery = ({ images, locale, name, fallbackLabel }: IProps) => {
  const t = useTranslations("productDetail");
  const [selected, setSelected] = useState(0);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const thumbnails = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const ordered = [...images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const current = ordered[selected] ?? ordered[0];
  const hasChoices = ordered.length > 1;
  const autoplay = playing ?? !reduce;
  const running = hasChoices && autoplay && visible && !hovered;

  const select = useCallback((index: number) => {
    setSelected(index);
    const strip = thumbnails.current;
    const item = strip?.children[index];
    if (!strip || !item) return;
    const rect = item.getBoundingClientRect();
    const track = strip.getBoundingClientRect();
    strip.scrollBy({ left: rect.left - track.left + (rect.width - track.width) / 2 });
  }, []);

  useEffect(() => {
    const node = frame.current;
    if (!node || !hasChoices) return;
    let onScreen = true;
    const update = () => setVisible(onScreen && !document.hidden);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      onScreen = !!entry?.isIntersecting;
      update();
    });
    observer?.observe(node);
    update();
    document.addEventListener("visibilitychange", update);
    return () => { observer?.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [hasChoices]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => select((selected + 1) % ordered.length), 5000);
    return () => window.clearTimeout(timer);
  }, [running, selected, ordered.length, select]);

  const choose = (index: number) => {
    setPlaying(false);
    primeSound();
    if (index !== selected) feedback("photo");
    select(index);
  };
  const move = (step: number) => choose((selected + step + ordered.length) % ordered.length);

  const onSwipe = (event: TouchEvent) => {
    const origin = start.current;
    start.current = null;
    if (!origin || !hasChoices) return;
    const touch = event.changedTouches[0];
    const distance = touch.clientX - origin.x;
    if (Math.abs(distance) < 44 || Math.abs(distance) < Math.abs(touch.clientY - origin.y)) return;
    const step = (distance > 0) === (locale === "ar") ? 1 : -1;
    move(step);
  };

  return (
    <div data-gallery className="min-w-0 space-y-3 lg:sticky lg:top-24" role="region" aria-label={t("gallery")}
      onFocus={event => { if (event.target.matches(":focus-visible")) setPlaying(false); }}
      onKeyDown={event => {
        if (!hasChoices || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        move((event.key === "ArrowLeft") === (locale === "ar") ? 1 : -1);
      }}>
      <div
        ref={frame}
        onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        className="relative aspect-square max-h-[58svh] w-full touch-pan-y touch-pinch-zoom overflow-hidden rounded-xl bg-surface shadow-rest ring-1 ring-ink/10"
        onTouchStart={({ touches }) => {
          start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchEnd={onSwipe}
      >
        <AnimatePresence initial={false}>
        <m.div key={current?.url ?? "fallback"} className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.035 }} animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.45, ease: "easeOut" }}>
          <StoreImage
            src={current?.url ?? null}
            alt={current ? pickLocalized(locale, current.altAr, current.altEn) ?? name : fallbackLabel}
            sizes={SIZES}
            className="object-contain"
            fallbackLabel={fallbackLabel}
            preload={selected === 0}
          />
        </m.div>
        </AnimatePresence>
        {hasChoices ? (
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-2">
            <button className={control} type="button" aria-label={t("previousPhoto")} onClick={() => move(-1)}><ChevronLeft className="rtl:rotate-180" /></button>
            <button className={control} type="button" aria-label={t(autoplay ? "pausePhotos" : "playPhotos")} onClick={() => { setHovered(false); setPlaying(!autoplay); }}>
              {autoplay ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <button className={control} type="button" aria-label={t("nextPhoto")} onClick={() => move(1)}><ChevronRight className="rtl:rotate-180" /></button>
            <span dir="ltr" aria-live={running ? "off" : "polite"} className="ms-auto rounded-full bg-paper/90 px-3 py-1 text-xs font-semibold tabular-nums text-ink shadow-rest">
              {selected + 1} / {ordered.length}
            </span>
          </div>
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
              onClick={() => choose(index)}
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
