import { describe, expect, it } from "vitest";
import { normalizeArabicDigits, normalizeDecimalInput } from "@/lib/normalizeDigits";

describe("normalizeDigits", () => {
  it("normalizes Arabic-Indic, Persian, and fullwidth digits", () => {
    expect(normalizeArabicDigits("١٢٣")).toBe("123");
    expect(normalizeArabicDigits("۱۲۳")).toBe("123");
    expect(normalizeArabicDigits("１２３")).toBe("123");
  });

  it("normalizes decimal input separators", () => {
    expect(normalizeDecimalInput("١٢٣٫٤٥")).toBe("123.45");
    expect(normalizeDecimalInput("١٬٢٣٤٫٥")).toBe("1234.5");
    expect(normalizeDecimalInput("1,234.50")).toBe("1234.50");
    expect(normalizeDecimalInput(" ١٢٠ ")).toBe("120");
  });

  it("ignores non-string values", () => {
    expect(normalizeDecimalInput(null)).toBe("");
    expect(normalizeDecimalInput(120)).toBe("");
  });
});
