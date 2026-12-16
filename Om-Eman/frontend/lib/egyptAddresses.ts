import type {
  IEgyptAddressOption,
  IEgyptLocation,
  TEgyptLocationType,
} from "@/interface";
import type { TLocale } from "@/lib/locale";
import { normalizeArabicDigits } from "@/lib/normalizeDigits";

export const getEgyptLocation = (
  locations: readonly IEgyptLocation[],
  id: string,
): IEgyptLocation | undefined => locations.find((location) => location.id === id);

export const getEgyptLocationName = (
  location: IEgyptLocation,
  locale: TLocale,
): string => (locale === "ar" ? location.nameAr : location.nameEn);

export const getEgyptChildren = (
  locations: readonly IEgyptLocation[],
  parentId: string | null,
  type: TEgyptLocationType,
): readonly IEgyptLocation[] =>
  locations.filter(
    (location) =>
      location.type === type &&
      (parentId === null ? location.parentId === null : location.parentId === parentId),
  );

export const normalizeLocationName = (value: string): string =>
  normalizeArabicDigits(value).toLowerCase().normalize("NFKD")
    .replace(/[\p{M}\u0640\s-]/gu, "")
    .replace(/\u0649/g, "\u064a")
    .replace(/\u0629/g, "\u0647");

export const toEgyptAddressOption = (
  location: IEgyptLocation,
  locale: TLocale,
): IEgyptAddressOption => ({
  value: location.id,
  label: getEgyptLocationName(location, locale),
  searchNames: [location.nameAr, location.nameEn, location.slug ?? ""].map(normalizeLocationName),
});

export const getEgyptAddressOptions = (
  locations: readonly IEgyptLocation[],
  parentId: string | null,
  type: TEgyptLocationType,
  locale: TLocale,
): IEgyptAddressOption[] => {
  const children = getEgyptChildren(locations, parentId, type);
  const counts = new Map<string, number>();
  for (const row of children) counts.set(row.nameEn, (counts.get(row.nameEn) ?? 0) + 1);
  return children
    .map((location) => {
      const option = toEgyptAddressOption(location, locale);
      if (locale === "en" && (counts.get(location.nameEn) ?? 0) > 1) {
        option.label = `${location.nameEn} (${location.nameAr})`;
      }
      return option;
    })
    .sort((a, b) => a.label.localeCompare(b.label, locale));
};

export const searchEgyptAddressOptions = (
  options: readonly IEgyptAddressOption[],
  query: string,
): IEgyptAddressOption[] => {
  const normalized = normalizeLocationName(query);
  if (!normalized) return [...options];
  return options.filter((option) => option.searchNames.some((name) => name.includes(normalized)))
    .sort((a, b) => Number(b.searchNames.includes(normalized)) - Number(a.searchNames.includes(normalized)));
};

export const findEgyptLocationByName = (
  locations: readonly IEgyptLocation[],
  value: string,
  type: TEgyptLocationType,
  parentId?: string,
): IEgyptLocation | undefined => {
  const normalized = value.trim().toLocaleLowerCase();
  if (!normalized) return undefined;
  return locations.find(
    (location) =>
      location.type === type &&
      (!parentId || location.parentId === parentId) &&
      (location.nameAr.toLocaleLowerCase() === normalized ||
        location.nameEn.toLocaleLowerCase() === normalized),
  );
};
