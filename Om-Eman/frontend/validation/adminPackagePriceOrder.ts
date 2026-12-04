import { z } from "zod";

const normalizeDecimal = (value: string): string => {
  const parts = value.split(".");
  const whole = parts[0] ?? "0";
  const fraction = parts[1] ?? "";
  return `${whole.padStart(14, "0")}${fraction.padEnd(4, "0")}`;
};

const isGreaterThan = (left: string, right: string): boolean =>
  normalizeDecimal(left) > normalizeDecimal(right);

export const validatePriceOrder = (
  value: { sellingPrice: string; compareAtPrice?: string | null },
  ctx: z.RefinementCtx,
): void => {
  if (typeof value.compareAtPrice === "string" && !isGreaterThan(value.compareAtPrice, value.sellingPrice)) {
    ctx.addIssue({ code: "custom", path: ["compareAtPrice"], message: "dashboard.validation.priceOrder" });
  }
};
