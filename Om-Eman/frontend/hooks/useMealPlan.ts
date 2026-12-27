"use client";

import { useState } from "react";
import { SimpleMeals } from "@/data/gift/simple";
import { FamilyMeals } from "@/data/gift/family";
import { FeastMeals } from "@/data/gift/feast";
import type { TMeal, TPlan } from "@/data/gift/types";
import type { TGift } from "@/validation/gift";
import { mealMonth, replaceDish } from "@/lib/giftMeals";

const plans = { simple: SimpleMeals, family: FamilyMeals, feast: FeastMeals };
interface IMonth { meals: TMeal[]; day: number }
interface ISelection extends IMonth { previous?: IMonth }

export const useMealPlan = (seed: string, spices: TGift["spices"]) => {
  const [plan, setPlan] = useState<TPlan>("simple");
  const [months, setMonths] = useState<Record<TPlan, ISelection>>(() => {
    const start = (key: TPlan) => ({ day: 0, meals: mealMonth(plans[key], key, seed, spices) });
    return { simple: start("simple"), family: start("family"), feast: start("feast") };
  });
  const { meals, day, previous } = months[plan];
  const update = (next: ISelection) => setMonths({ ...months, [plan]: next });
  const setDay = (value: number) => update({ ...months[plan], day: value });
  const changeDay = () => update({ meals: replaceDish(plans[plan], plan, meals, day), day, previous: { meals, day } });
  const renew = () => update({
    meals: mealMonth(plans[plan], plan, `${seed}:${Math.random()}`, spices, meals), day: 0, previous: { meals, day },
  });
  const undo = () => { if (previous) update(previous); };
  return { plan, setPlan, day, setDay, meals, changeDay, renew, undo, canUndo: Boolean(previous) };
};
