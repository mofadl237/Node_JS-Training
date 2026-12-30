import type { TPart } from "@/validation/catalogBuild";
import { money, units } from "./packageMargin";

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
