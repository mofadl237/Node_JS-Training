import type {
  IEgyptAddressOption,
  IEgyptLocation,
  TEgyptLocationType,
} from "@/interface";
import type { TLocale } from "@/lib/locale";
import { normalizeArabicDigits } from "@/lib/normalizeDigits";

const indexes = new WeakMap<readonly IEgyptLocation[], {
  byId: Map<string, IEgyptLocation>; children: Map<string | null, IEgyptLocation[]>;
}>();

function locationIndex(locations: readonly IEgyptLocation[]) {
  const cached = indexes.get(locations);
  if (cached) return cached;
  const byId = new Map<string, IEgyptLocation>();
  const children = new Map<string | null, IEgyptLocation[]>();
  for (const row of locations) {
    byId.set(row.id, row);
    const group = children.get(row.parentId) ?? [];
    group.push(row);
    children.set(row.parentId, group);
  }
  const index = { byId, children };
  indexes.set(locations, index);
  return index;
}

export const getEgyptLocation = (
  locations: readonly IEgyptLocation[],
  id: string,
): IEgyptLocation | undefined => id ? locationIndex(locations).byId.get(id) : undefined;

export const getEgyptLocationName = (
  location: IEgyptLocation,
  locale: TLocale,
): string => (locale === "ar" ? location.nameAr : location.nameEn);

export const getEgyptChildren = (
  locations: readonly IEgyptLocation[],
  parentId: string | null,
  type: TEgyptLocationType,
): readonly IEgyptLocation[] =>
  (locationIndex(locations).children.get(parentId) ?? []).filter(row => row.type === type);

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
  const candidates = parentId || type === "governorate" ? getEgyptChildren(locations, parentId ?? null, type) : locations;
  return candidates.find(
    (location) =>
      location.type === type &&
      (!parentId || location.parentId === parentId) &&
      (location.nameAr.toLocaleLowerCase() === normalized ||
        location.nameEn.toLocaleLowerCase() === normalized),
  );
};
