"use client";

import { useRef } from "react";
import { ChefHat, CookingPot, Dice5, PartyPopper, RefreshCw, Soup, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import type { TGift } from "@/validation/gift";
import { useMealPlan } from "@/hooks/useMealPlan";
import MealCard from "./MealCard";
import GiftConversation from "./GiftConversation";

const choices = [
  { key: "simple", icon: Soup }, { key: "family", icon: CookingPot }, { key: "feast", icon: PartyPopper },
] as const;

interface IProps { gift: TGift; seed: string; ring: () => void }

const MealPlanner = ({ gift, seed, ring }: IProps) => {
  const t = useTranslations("gift");
  const { plan, setPlan, meals, day, setDay, renew, changeDay, undo, canUndo } = useMealPlan(seed, gift.spices);
  const card = useRef<HTMLDivElement>(null);
  const showDish = () => card.current?.scrollIntoView({ block: "nearest" });
  const change = (action: () => void) => { action(); showDish(); ring(); };

  return (
    <section className="gift-rise space-y-5 pt-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <p className="flex items-center gap-2 rounded-full bg-card-2 px-4 py-2 text-sm font-bold text-primary"><ChefHat aria-hidden />{gift.name ? t("dedication", { name: gift.name }) : t("fromEman")}</p>
      </div>
      <GiftConversation />
      <div className="grid grid-cols-3 gap-2" role="group" aria-label={t("plans")}>
        {choices.map(({ key, icon: Icon }) => (
          <button key={key} type="button" aria-pressed={plan === key} onClick={() => { setPlan(key); ring(); }}
            className="group flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-primary/15 bg-surface px-1.5 py-3 shadow-rest transition-all hover:shadow-hover focus-visible:outline-accent aria-pressed:-translate-y-1 aria-pressed:bg-primary aria-pressed:text-on-primary motion-reduce:transition-none">
            <Icon aria-hidden className="mb-1 size-6 transition-transform duration-300 motion-safe:group-hover:-rotate-12" />
            <span className="text-sm font-bold text-balance sm:text-lg">{t(`plan.${key}`)}</span>
            <span className="text-xs opacity-85">{t(`level.${key}`)}</span>
          </button>
        ))}
      </div>
      <p key={plan} className="animate-fade-up px-2 text-center text-sm leading-7 text-ink-soft">{t(`planNote.${plan}`)}</p>
      <div ref={card} aria-live="polite" className="scroll-mt-4"><MealCard key={meals[day][1]} meal={meals[day]} day={day + 1} purchased={gift.spices} /></div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button onClick={() => change(changeDay)} className="group rounded-full px-3 shadow-hover">
          <Dice5 aria-hidden className="transition-transform duration-500 motion-safe:group-hover:rotate-180" />{t("surprise")}
        </Button>
        <Button variant="soft" className="rounded-full px-3" onClick={() => change(renew)}><RefreshCw aria-hidden className="size-4" />{t("renew")}</Button>
      </div>
      <div className="rounded-lg bg-surface p-3 shadow-rest sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{t("calendar")}</h3>
          {canUndo && <Button variant="ghost" className="px-2 text-sm" onClick={() => change(undo)}><Undo2 aria-hidden className="size-4" />{t("undo")}</Button>}
        </div>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-6">
          {meals.map((meal, index) => (
            <button type="button" key={meal[1]} aria-pressed={day === index} aria-label={t("day", { number: index + 1 })}
              onClick={() => { setDay(index); ring(); showDish(); }}
              className="min-h-11 cursor-pointer rounded-md bg-paper font-semibold tabular-nums transition-all hover:bg-card-1 focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-on-primary motion-safe:active:scale-90">
              {index + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MealPlanner;
