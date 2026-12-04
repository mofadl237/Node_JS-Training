import { normalizeArabic } from "./arabic/normalize-arabic.js";

export interface IProductSearchSource {
  readonly nameAr?: string | null | undefined;
  readonly nameEn?: string | null | undefined;
  readonly brand?: string | null | undefined;
  readonly searchKeywords?: string | null | undefined;
  readonly searchNameArNormalized?: string | null | undefined;
  readonly searchNameEnNormalized?: string | null | undefined;
  readonly searchText?: string | null | undefined;
}

export interface IProductSearchDerivationOptions {
  readonly preserveExplicitDerived?: boolean | undefined;
}

export interface IProductSearchFields {
  readonly searchNameArNormalized: string;
  readonly searchNameEnNormalized: string | null;
  readonly searchText: string | null;
}

export function deriveProductSearchFields(
  source: IProductSearchSource,
  options: IProductSearchDerivationOptions = {},
): IProductSearchFields {
  const normalizedNameAr = normalizeArabic(source.nameAr ?? "");
  const normalizedNameEn = source.nameEn ? normalizeArabic(source.nameEn) : null;
  const preserve = options.preserveExplicitDerived === true;

  const searchNameArNormalized =
    preserve && source.searchNameArNormalized != null
      ? source.searchNameArNormalized
      : normalizedNameAr;
  const searchNameEnNormalized =
    preserve && source.searchNameEnNormalized != null
      ? source.searchNameEnNormalized
      : normalizedNameEn;

  const derivedSearchText = [
    searchNameArNormalized,
    searchNameEnNormalized,
    source.searchKeywords,
    source.brand,
  ]
    .filter((value): value is string => Boolean(value))
    .join(" ");
  const searchText =
    preserve && source.searchText != null ? source.searchText : derivedSearchText;

  return {
    searchNameArNormalized,
    searchNameEnNormalized,
    searchText: searchText.length > 0 ? searchText : null,
  };
}
