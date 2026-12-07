const ARABIC_DIACRITICS = /[\u064B-\u065F\u0670]/g;

export const slugifyName = (value: string): string =>
  value
    .normalize("NFKD")
    .replace(ARABIC_DIACRITICS, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
