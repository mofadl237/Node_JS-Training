import type { TMeal, TPlan } from "@/data/gift/types";
import type { TGift } from "@/validation/gift";

export const mealUses = (meal: TMeal, spice: string) =>
  meal[3].toLowerCase().includes(spice === "pepper" ? "black pepper" : spice);

function foodGroup(meal: TMeal) {
  const foods = meal[3];
  if (/chicken|drumsticks|thighs|wings|gizzards|turkey|pigeon|duck|quail|rabbit/.test(foods)) return "poultry";
  if (/fish|sardines|mackerel|tilapia|tuna|mullet|herring|prawn|squid|crab|clam|grouper|sea bass|sea bream/.test(foods)) return "fish";
  if (/lamb|beef|mince|ribs|veal|tenderloin|sausages|pastrami|oxtail|trotters|liver/.test(foods)) return "meat";
  if (/lentil|chickpea|bean/.test(foods)) return "pulses";
  if (/eggs|cheese/.test(foods)) return "eggs";
  return "vegetables";
}

function fitsDay(meal: TMeal, plan: TPlan, day: number) {
  if (plan !== "simple") return true;
  const group = foodGroup(meal);
  const weeklySpecial = group === "poultry" || group === "fish";
  return weeklySpecial === (day % 7 === 6);
}

const randomSequence = (key: string) => {
  let state = 0;
  for (const char of key) state = (Math.imul(state, 31) + char.charCodeAt(0)) >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

export function mealMonth(pool: readonly TMeal[], plan: TPlan, seed: string, spices: TGift["spices"], previous: readonly TMeal[] = []) {
  const random = randomSequence(`${seed}:${plan}`);
  const available = new Set(pool);
  const days: TMeal[] = [];
  const seen = new Set(previous);
  for (let day = 0; day < 30; day++) {
    const candidates = [...available].filter((meal) => fitsDay(meal, plan, day) && meal !== previous[day]);
    const prior = days[day - 1];
    const ranked = candidates.map((meal) => {
      const matches = spices.filter((spice) => mealUses(meal, spice)).length;
      const sameGroup = prior && foodGroup(prior) === foodGroup(meal);
      const fresh = !seen.has(meal);
      const score = random() * 6 + Math.min(2, matches) * (day === 0 ? 5 : 0.65)
        + (fresh ? 5 : 0) - (sameGroup ? 7 : 0);
      return { meal, score };
    });
    const chosen = ranked.reduce((best, item) => item.score > best.score ? item : best).meal;
    available.delete(chosen);
    days.push(chosen);
  }
  return days;
}

export function replaceDish(pool: readonly TMeal[], plan: TPlan, month: TMeal[], day: number) {
  const options = pool.filter((meal) => fitsDay(meal, plan, day) && !month.includes(meal));
  if (!options.length) return month;
  const next = options[Math.floor(Math.random() * options.length)];
  return month.map((meal, index) => index === day ? next : meal);
}
