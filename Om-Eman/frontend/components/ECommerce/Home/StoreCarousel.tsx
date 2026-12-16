"use client";

import { Children, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useStoreCarousel } from "@/hooks/useStoreCarousel";
import { cn } from "@/lib/utils";

interface IProps {
  kind: "categories" | "products";
  children: ReactNode;
}

const control = "grid size-11 cursor-pointer place-items-center rounded-full bg-surface text-ink shadow-rest transition-all hover:bg-primary/10 hover:text-primary motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-primary";

export default function StoreCarousel({ kind, children }: IProps) {
  const t = useTranslations();
  const rtl = useLocale() === "ar";
  const categories = kind === "categories";
  const { trackRef, page, pages, goTo, paused, reduced, toggle } = useStoreCarousel(
    categories ? 5000 : 10000, rtl, Children.count(children),
  );
  const title = t(categories ? "home.categories.title" : "home.featured.title");

  return (
    <div role="region" aria-label={title} className="min-w-0">
      <div
        ref={trackRef}
        className={cn(
          "-mx-2 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain py-3 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          pages > 1 && "cursor-grab active:cursor-grabbing",
          categories ? "[&>*]:basis-[74%] sm:[&>*]:basis-[44%] lg:[&>*]:basis-1/3" : "[&>*]:basis-full",
        )}
      >
        {Children.map(children, (child) => (
          <div className="min-w-0 shrink-0 snap-start px-2 [&>*]:h-full">{child}</div>
        ))}
      </div>
      {pages > 1 ? (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1 sm:gap-3">
          <button type="button" className={control} onClick={() => goTo(page - 1)} aria-label={t(categories ? "home.categories.previous" : "catalog.previousPage")}>
            <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
          </button>
          {categories ? (
            <div className="flex items-center gap-3 px-2 text-xs font-semibold text-ink-soft" aria-label={t("catalog.pageLabel", { page: page + 1, total: pages })}>
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-primary/15 sm:w-32">
                <div className="h-full origin-left rounded-full bg-primary transition-transform duration-300 motion-reduce:transition-none rtl:origin-right" style={{ transform: `scaleX(${(page + 1) / pages})` }} />
              </div>
              <span dir="ltr" className="tabular-nums">{page + 1} / {pages}</span>
            </div>
          ) : Array.from({ length: pages }, (_, index) => (
            <button
              key={index}
              type="button"
              className={cn(control, "font-semibold", index === page && "bg-primary text-on-primary hover:bg-primary hover:text-on-primary")}
              aria-label={t("catalog.pageLabel", { page: index + 1, total: pages })}
              aria-current={index === page ? "page" : undefined}
              onClick={() => goTo(index)}
            >
              {index + 1}
            </button>
          ))}
          <button type="button" className={control} onClick={() => goTo(page + 1)} aria-label={t(categories ? "home.categories.next" : "catalog.nextPage")}>
            <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
          </button>
          {!reduced ? (
            <button type="button" className={cn(control, "bg-surface-2 text-primary shadow-none")} onClick={toggle} aria-label={t(paused ? "catalog.play" : "catalog.pause")}>
              {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
