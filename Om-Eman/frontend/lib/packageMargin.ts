import { normalizeDecimalInput } from "@/lib/normalizeDigits";

export const units = (value: unknown) => {
  const text = normalizeDecimalInput(value);
  if (!/^\d{1,14}(?:\.\d{1,4})?$/.test(text)) return null;
  const [whole, fraction = ""] = text.split(".");
  return BigInt(whole + fraction.padEnd(4, "0"));
};

export const money = (value: bigint) => {
  const digits = (value < BigInt(0) ? -value : value).toString().padStart(5, "0");
  return `${value < BigInt(0) ? "-" : ""}${digits.slice(0, -4)}.${digits.slice(-4)}`.replace(/0{1,2}$/, "");
};

export const packageMargin = (sale: unknown, cost: unknown, list: unknown) => {
  const price = units(sale);
  const original = units(list);
  const unitCost = units(cost);
  if (price === null || unitCost === null) return null;
  const profit = price - unitCost;
  const partner = profit > BigInt(0) ? (profit * BigInt(15) + BigInt(50)) / BigInt(100) : BigInt(0);
  return {
    discount: money(original !== null && original > price ? original - price : BigInt(0)),
    profit: money(profit), partner: money(partner), owner: money(profit - partner),
  };
};
