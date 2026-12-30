import type { TPart } from "@/validation/catalogBuild";
import { money, units } from "./packageMargin";

export function originalPrice(row: TPart) {
  const price = units(row.original);
  return price === null ? "—" : money(price);
}

export function bundleSavings(original: string, sale: string) {
  const list = units(original);
  const price = units(sale);
  if (!list || !price || price >= list) return null;
  const saved = list - price;
  const tenths = (saved * BigInt(1000) + list / BigInt(2)) / list;
  return { amount: money(saved), percent: Number(tenths) / 10 };
}

export function bundleTotal(rows: TPart[], field: "cost" | "original") {
  if (!rows.length) return "";
  let total = BigInt(0);
  for (const row of rows) {
    const price = units(row[field] ?? row.missingCost);
    const quantity = units(row.quantity);
    if (price === null || !quantity) return "";
    total += price * quantity;
  }
  return money((total + BigInt(5000)) / BigInt(10000));
}
