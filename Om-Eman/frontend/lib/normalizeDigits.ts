const DIGIT_STARTS = [0x0660, 0x06f0, 0xff10] as const;
const ARABIC_DECIMAL = String.fromCharCode(0x066b);
const ARABIC_GROUPING = String.fromCharCode(0x066c);

const DIGIT_MAP: Record<string, string> = Object.fromEntries(
  DIGIT_STARTS.flatMap((start) =>
    Array.from({ length: 10 }, (_, index) => [
      String.fromCharCode(start + index),
      String(index),
    ]),
  ),
);

const DIGIT_PATTERN = new RegExp(
  `[${DIGIT_STARTS.map((start) => `${String.fromCharCode(start)}-${String.fromCharCode(start + 9)}`).join("")}]`,
  "g",
);

export const normalizeArabicDigits = (value: string): string =>
  value.replace(DIGIT_PATTERN, (digit) => DIGIT_MAP[digit] ?? digit);

export const normalizeDecimalInput = (value: unknown): string => {
  const text = typeof value === "string" ? value : "";
  return normalizeArabicDigits(text)
    .split(ARABIC_DECIMAL)
    .join(".")
    .split(ARABIC_GROUPING)
    .join("")
    .split(",")
    .join("")
    .trim();
};
