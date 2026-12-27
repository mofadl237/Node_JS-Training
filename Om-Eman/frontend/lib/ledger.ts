import { normalizeArabicDigits } from "@/lib/normalizeDigits";

export const ledgerInput = (value: FormDataEntryValue | null) =>
  normalizeArabicDigits(String(value ?? "").trim()).replace(/[٫,]/, ".");

export const ledgerAmount = (value: string) => {
  const [whole, decimal] = value.split(".");
  const fraction = decimal?.replace(/0+$/, "");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${fraction ? `.${fraction}` : ""}`;
};
