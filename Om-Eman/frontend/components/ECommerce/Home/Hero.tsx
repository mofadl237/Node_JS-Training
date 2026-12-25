import { Sprout } from "lucide-react";
import { getTranslations } from "next-intl/server";
import HeroCta from "@/components/ECommerce/Home/HeroCta";
import HeroOrnament from "@/components/ECommerce/Home/HeroOrnament";
import HeroSlider from "@/components/ECommerce/Home/HeroSlider";

export const Hero = async () => {
  // 1- state
  const t = await getTranslations("home.hero");

  // 3- render
  return (
    <section
      aria-labelledby="home-hero-title"
      className="store-hero relative isolate overflow-hidden bg-on-accent text-(--hero-cream)"
    >
      <HeroOrnament />
      <div className="mx-auto grid max-w-[100rem] items-center gap-2 px-4 pt-5 pb-10 sm:px-[5%] sm:pt-8 md:grid-cols-[2fr_3fr] md:gap-[4%] md:py-[clamp(2.75rem,5vw,5rem)]">
        <div className="animate-fade-up flex min-w-0 flex-col items-center text-center md:items-start md:pb-8 md:text-start">
          <p className="flex items-center gap-2 text-sm font-semibold text-(--hero-gold) uppercase ltr:tracking-[0.16em] rtl:text-lg">
            <Sprout aria-hidden className="size-5" />
            {t("eyebrow")}
            <span aria-hidden className="h-px w-12 bg-current opacity-60 max-md:hidden" />
          </p>
          <h1
            id="home-hero-title"
            className="mt-3 font-display text-[clamp(2.5rem,10vw,3.75rem)] leading-[1.16] font-bold md:text-[clamp(2rem,4.65vw,4.6rem)] rtl:text-[clamp(3rem,13vw,4rem)] rtl:leading-[1.25] rtl:md:text-[clamp(2.6rem,5.8vw,5.75rem)]"
          >
            {t("title")}{" "}
            <span className="relative block w-fit text-(--hero-gold) max-md:mx-auto">
              {t("highlight")}
              <svg aria-hidden viewBox="0 0 300 16" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-[0.19em] h-[0.18em] w-full fill-current">
                <path d="M1 12Q121 -6 264 5Q286 7 300 12Q155 2 1 14Z M58 16Q170 5 260 12Q135 9 58 16Z" />
              </svg>
            </span>
          </h1>
          <p className="mt-5 max-w-[36ch] text-base leading-relaxed text-pretty opacity-85 lg:mt-7 lg:text-lg rtl:leading-[1.85]">
            {t("description")}
          </p>
          <HeroCta />
        </div>
        <HeroSlider />
      </div>
    </section>
  );
};
