import { useLocale, useTranslations } from "next-intl";
import { Sparkles, Sprout } from "lucide-react";
import ClayPot from "./ClayPot";
import { mealUses } from "@/lib/giftMeals";
import { spices, type TGift } from "@/validation/gift";
import type { TMeal } from "@/data/gift/types";

interface IProps { meal: TMeal; day: number; purchased: TGift["spices"] }

const MealCard = ({ meal, day, purchased }: IProps) => {
  const t = useTranslations("gift");
  const ar = useLocale() === "ar";
  const ingredients = ar ? meal[2].split("، ") : meal[3].split(", ");
  const matches = (spice: string) => mealUses(meal, spice);
  const featured = purchased.find(matches);
  const tip = featured ?? spices.find(matches);

  return (
    <article className="animate-fade-up scroll-mt-4 overflow-hidden rounded-lg border border-accent/35 bg-surface shadow-hover motion-safe:[animation-duration:450ms]">
      <header className="relative isolate min-h-36 overflow-hidden bg-linear-to-br from-card-1 to-card-2 p-5 pe-28 sm:p-7 sm:pe-44">
        <ClayPot />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-sm font-semibold text-on-primary">
          <Sprout aria-hidden className="size-4" />{t("day", { number: day })}
        </span>
        <h3 className="mt-3 font-display text-3xl leading-snug font-bold">{ar ? meal[0] : meal[1]}</h3>
        {featured && <p className="mt-2 font-semibold text-primary">{t("match", { spice: t(`spices.${featured}`) })}</p>}
      </header>
      <div className="space-y-4 p-5 sm:p-7">
        <h4 className="font-bold">{t("ingredients")}</h4>
        <ul className="flex flex-wrap gap-2">
          {ingredients.map((item, index) => (
            <li key={item} style={{ animationDelay: `${index * 32}ms` }}
              className="animate-fade-up rounded-full border border-primary/10 bg-paper px-3 py-1.5 text-sm font-semibold">{item}</li>
          ))}
        </ul>
        {tip && <p className="flex items-start gap-2 rounded-md bg-primary/5 p-3 text-sm leading-7">
          <Sparkles aria-hidden className="mt-1 size-5 shrink-0 text-accent" />
          <span><b className="text-primary">{t("secret")} </b>{t(`tips.${tip}`)}</span>
        </p>}
      </div>
    </article>
  );
};

export default MealCard;
