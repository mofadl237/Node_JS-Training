"use client";

import { useState } from "react";
import { LoaderCircle, MoonStar, Pause, Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Recitations } from "@/data/gift/remembrance";
import type { useGiftAudio } from "@/hooks/useGiftAudio";
import { cn } from "@/lib/utils";

interface IProps { sound: ReturnType<typeof useGiftAudio> }

const GiftRemembrance = ({ sound }: IProps) => {
  const t = useTranslations("gift.remembrance");
  const [counts, setCounts] = useState(() => Recitations.map(() => 0));
  const { index, state, playing, select } = sound;
  const current = Recitations[index];
  const count = counts[index];
  const Icon = state === "loading" ? LoaderCircle : playing ? Pause : Play;
  const updateCount = (reset: boolean) => setCounts((values) => values.map((value, i) =>
    i === index ? (reset ? 0 : value + 1) : value));

  return (
    <section data-audio-control className="gift-rise relative isolate overflow-hidden rounded-lg bg-primary p-4 text-on-primary shadow-hover sm:p-7">
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-br from-ink/15 via-transparent to-on-accent/20" />
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><MoonStar aria-hidden className="size-5" />{t("title")}</h2>
        <span className="text-xs font-semibold opacity-85">{t("reciter")}</span>
      </header>
      <p className="mt-2 text-sm leading-6 opacity-90">{t("intro")}</p>
      <div className="my-4 grid grid-cols-3 gap-1.5" role="group" aria-label={t("title")}>
        {Recitations.map(({ id }, i) => (
          <button key={id} type="button" aria-pressed={i === index} onClick={() => select(i)}
            className="min-h-11 cursor-pointer rounded-md border border-on-primary/30 px-1 text-xs font-bold transition-all hover:bg-on-primary/20 focus-visible:outline-on-primary aria-pressed:bg-surface aria-pressed:text-primary sm:text-sm">
            {t(id)}
          </button>
        ))}
      </div>
      <div className="space-y-3 text-center">
        <p lang="ar" dir="rtl" className="text-[1.32rem] leading-[2.1] font-semibold text-balance sm:text-2xl sm:leading-[2.1]">{current.verse}</p>
        <p className="text-xs opacity-90">{t(`${current.id}Source`)}</p>
      </div>
      <div className="my-4 flex items-center justify-center gap-3">
        <span aria-hidden className="h-px grow bg-linear-to-r from-transparent to-on-primary/45" />
        <button type="button" aria-label={t(playing ? "pause" : "play")} onClick={() => select(index)}
          className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-surface px-4 text-sm font-bold text-primary shadow-rest transition-transform motion-safe:hover:scale-105 motion-safe:active:scale-95">
          <Icon aria-hidden className={cn("size-4", state === "loading" && "motion-safe:animate-spin")} />{t(playing ? "pause" : "play")}
          {playing && <span className="gift-wave flex h-5 items-center gap-0.5" aria-hidden>{[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className="h-4 w-0.5 rounded-full bg-current" style={{ animationDelay: `${-i * 150}ms` }} />
          ))}</span>}
        </button>
        <span aria-hidden className="h-px grow bg-linear-to-l from-transparent to-on-primary/45" />
      </div>
      {state === "error" && <p role="status" className="mb-3 text-sm">{t("error")}</p>}
      <div className="flex items-center gap-2 rounded-md bg-on-primary/10 p-2">
        <button type="button" onClick={() => updateCount(false)} className="flex min-w-0 grow cursor-pointer items-center gap-3 rounded-md text-start transition-transform motion-safe:active:scale-[.97]">
          <span key={`${index}-${count}`} className="gift-bead grid size-12 shrink-0 place-items-center rounded-full border border-on-primary/50 font-bold tabular-nums">{count}</span>
          <span><b lang="ar" dir="rtl" className="block text-base leading-8">{current.dhikr}</b><span className="block text-xs opacity-85">{t("counter")}</span></span>
        </button>
        <button type="button" onClick={() => updateCount(true)} aria-label={t("reset")} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-on-primary/10">
          <RotateCcw aria-hidden className="size-4" />
        </button>
      </div>
    </section>
  );
};

export default GiftRemembrance;
