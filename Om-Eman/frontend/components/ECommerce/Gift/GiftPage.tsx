"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Gift, Leaf } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BRAND_ASSETS } from "@/lib/brandAssets";
import { useGiftAudio } from "@/hooks/useGiftAudio";
import { useLinkCode } from "@/hooks/useLinkCode";
import { useGetGiftQuery } from "@/store/giftApi";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import GiftPromise from "./GiftPromise";
import GiftFeedback from "./GiftFeedback";
import GiftReceipt from "./GiftReceipt";
import GiftReward from "./GiftReward";
import GiftToolbar from "./GiftToolbar";
import GiftRemembrance from "./GiftRemembrance";
import GiftClosing from "./GiftClosing";
import type { TThemeName } from "@/lib/theme";

const MealPlanner = dynamic(() => import("./MealPlanner"), { loading: () => <Skeleton className="h-96 rounded-lg" /> });

const GiftPage = () => {
  const t = useTranslations("gift");
  const code = useLinkCode();
  const { currentData: gift, isError, refetch } = useGetGiftQuery(code || "", { skip: !code });
  const sound = useGiftAudio();
  const [theme, setTheme] = useState<TThemeName>("attar");
  const mealSection = useRef<HTMLDivElement>(null);
  const ordinal = gift?.ordinal;
  const welcome = ordinal ? t("returning", { count: ordinal }) : t("welcome");

  return (
    <main data-theme={theme} onClickCapture={gift ? sound.firstGesture : undefined} className="min-h-dvh bg-paper pb-12 text-ink transition-colors duration-500 motion-reduce:transition-none">
      <header className="relative isolate overflow-hidden bg-primary pb-20 text-center text-on-primary">
        <div className="absolute inset-0 -z-10 bg-radial from-glow/25 via-transparent to-on-accent/45" />
        <div className="absolute inset-x-0 top-0 -z-10 h-1 bg-accent" />
        <Leaf aria-hidden className="gift-leaf absolute -start-12 top-12 -z-10 size-48 -rotate-45 opacity-10" />
        <Leaf aria-hidden className="gift-leaf absolute -end-14 bottom-6 -z-10 size-56 rotate-45 opacity-10 [animation-delay:-3s]" />
        <GiftToolbar theme={theme} setTheme={setTheme} sound={sound} />
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 px-5 pt-4 sm:pt-6">
          <div className="gift-medallion relative rounded-full bg-surface p-1 shadow-floating ring-4 ring-on-primary/20">
            <Image alt={t("brand")} src={BRAND_ASSETS.fullLogo} width={104} height={104} preload unoptimized className="rounded-full" />
          </div>
          {gift ? (
            <div className="animate-fade-up space-y-3">
              <p className="text-sm font-semibold text-on-primary">{t("welcome")}</p>
              <h1 className="font-display text-4xl leading-snug font-bold text-balance [overflow-wrap:anywhere] sm:text-5xl">
                {gift.name ? t("thanks", { name: gift.name }) : t("anonymous")}
              </h1>
              {ordinal && <p className="mx-auto w-fit rounded-full border border-on-primary/25 bg-on-primary/10 px-4 py-2 text-sm font-semibold">{welcome}</p>}
              <p className="mx-auto max-w-lg text-lg leading-relaxed text-pretty">{t("note")}</p>
            </div>
          ) : isError || code === "" ? <p role="alert">{t("unavailable")}</p> : <Skeleton className="mt-3 h-28 w-full max-w-md opacity-30" />}
        </div>
      </header>
      <div className="relative mx-auto -mt-12 max-w-3xl space-y-6 px-3 sm:px-6">
        {gift ? (
          <>
            <GiftReceipt gift={gift} />
            {gift.reward && <GiftReward code={gift.reward} name={gift.name} ring={sound.ring} />}
            <GiftRemembrance sound={sound} />
            {gift.hasBundle && <Button size="lg" aria-controls="gift-meals" onClick={() => {
              sound.ring(); mealSection.current?.scrollIntoView({ block: "start" });
            }} className="gift-invite w-full rounded-full px-2 text-base shadow-hover"><Gift aria-hidden className="size-5" />{t("openBundle")}</Button>}
            <GiftPromise name={gift.name} />
            <GiftFeedback key={code} name={gift.name} ring={sound.ring} />
            {gift.hasBundle && code && <div ref={mealSection} id="gift-meals" className="scroll-mt-4"><MealPlanner key={code} seed={code} gift={gift} ring={sound.ring} /></div>}
            <GiftClosing name={gift.name} ordinal={gift.ordinal} />
          </>
        ) : (isError || code === "") && <div className="flex justify-center gap-3 rounded-lg bg-surface p-5 shadow-hover">
          {code && <Button onClick={() => refetch()}>{t("retry")}</Button>}
          <Link href="/" className={buttonVariants({ variant: "soft" })}>{t("brand")}</Link>
        </div>}
      </div>
    </main>
  );
};

export default GiftPage;
