"use client";

import { useLocale, useTranslations } from "next-intl";
import HeroControls from "@/components/ECommerce/Home/HeroControls";
import { StoreImage } from "@/components/shared/StoreImage";
import { useStoreCarousel } from "@/hooks/useStoreCarousel";
import { HERO_SLIDES } from "@/lib/brandAssets";

const SLIDE_INTERVAL_MS = 6500;

const HeroSlider = () => {
  // 1- state
  const t = useTranslations("home.hero");
  const rtl = useLocale() === "ar";
  const { trackRef, page, goTo, paused, reduced, toggle } = useStoreCarousel(
    SLIDE_INTERVAL_MS, rtl, HERO_SLIDES.length,
  );

  // 3- render
  return (
    <div role="group" aria-label={t("gallery")} className="order-first min-w-0 md:order-last">
      <div className="relative rounded-lg border border-accent/50 p-1 shadow-floating md:p-1.5">
        <div
          ref={trackRef}
          className="flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[1rem] select-none [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
        >
          {HERO_SLIDES.map(({ id, src }, index) => (
            <div key={id} aria-hidden={index !== page} className="relative aspect-video w-full shrink-0 snap-start">
              <StoreImage
                src={src}
                alt={t(`slides.${id}`)}
                sizes="(min-width: 1600px) 820px, (min-width: 768px) 52vw, 96vw"
                preload={index === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
      <HeroControls page={page} goTo={goTo} paused={paused} toggle={toggle} reduced={reduced} />
    </div>
  );
};

export default HeroSlider;
