import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { HERO_SLIDES } from "@/lib/brandAssets";
import { cn } from "@/lib/utils";

interface IProps {
  page: number;
  paused: boolean;
  reduced: boolean | null;
  goTo: (index: number) => void;
  toggle: () => void;
}

const control = "grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-accent/15 hover:text-(--hero-gold) focus-visible:outline-2 focus-visible:outline-current";

const HeroControls = ({ page, paused, reduced, toggle, goTo }: IProps) => {
  // 1- state
  const t = useTranslations();
  const PlaybackIcon = paused ? Play : Pause;

  // 3- render
  return (
    <div className="mt-1 flex items-center justify-center md:mt-3">
      <button type="button" className={control} onClick={() => goTo(page - 1)} aria-label={t("home.banners.prev")}>
        <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
      </button>
      {HERO_SLIDES.map(({ id }, index) => (
        <button
          key={id}
          type="button"
          className="group grid h-11 w-9 cursor-pointer place-items-center rounded-sm focus-visible:outline-2 focus-visible:outline-current sm:w-12"
          aria-label={t(`home.hero.slides.${id}`)}
          aria-current={index === page ? "true" : undefined}
          onClick={() => goTo(index)}
        >
          <span className={cn(
            "h-1 w-4/5 rounded-full transition-[scale,background-color] duration-300 motion-reduce:transition-none",
            index === page ? "bg-(--hero-gold)" : "scale-x-75 bg-current/30 group-hover:bg-current/70",
          )} />
        </button>
      ))}
      <button type="button" className={control} onClick={() => goTo(page + 1)} aria-label={t("home.banners.next")}>
        <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
      </button>
      {!reduced && (
        <button type="button" className={control} onClick={toggle} aria-label={t(paused ? "catalog.play" : "catalog.pause")}>
          <PlaybackIcon className="size-3.5 fill-current" aria-hidden />
        </button>
      )}
    </div>
  );
};

export default HeroControls;
