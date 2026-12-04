import { describe, expect, it } from "vitest";
import { ARABIC_NORMALIZATION_CASES } from "../../src/utils/arabic/normalize-arabic.js";
import { deriveProductSearchFields } from "../../src/utils/product-search-fields.js";

describe("deriveProductSearchFields", () => {
  it("derives normalized names and searchText in importer order", () => {
    expect(
      deriveProductSearchFields({
        nameAr: "كزبرة",
        nameEn: "Coriander Seeds",
        searchKeywords: "بهار كزبرة",
        brand: "عطارة",
      }),
    ).toEqual({
      searchNameArNormalized: "كزبره",
      searchNameEnNormalized: "coriander seeds",
      searchText: "كزبره coriander seeds بهار كزبرة عطارة",
    });
  });

  it("uses normalizeArabic for Arabic normalization cases", () => {
    for (const testCase of ARABIC_NORMALIZATION_CASES.slice(0, 5)) {
      expect(
        deriveProductSearchFields({ nameAr: testCase.input }).searchNameArNormalized,
      ).toBe(testCase.expected);
    }
  });

  it("returns null searchText when every part is empty", () => {
    expect(deriveProductSearchFields({ nameAr: "" })).toEqual({
      searchNameArNormalized: "",
      searchNameEnNormalized: null,
      searchText: null,
    });
  });

  it("ignores supplied derived fields by default", () => {
    expect(
      deriveProductSearchFields({
        nameAr: "نعناع",
        searchNameArNormalized: "stale",
        searchNameEnNormalized: "stale",
        searchText: "stale blob",
      }),
    ).toEqual({
      searchNameArNormalized: "نعناع",
      searchNameEnNormalized: null,
      searchText: "نعناع",
    });
  });

  it("preserves explicit derived fields for importer parity", () => {
    expect(
      deriveProductSearchFields(
        {
          nameAr: "نعناع",
          nameEn: "Mint",
          searchNameArNormalized: "نعناع صريح",
          searchNameEnNormalized: "mint explicit",
          searchKeywords: "عشبة",
          brand: "علامة",
          searchText: "blob صريح",
        },
        { preserveExplicitDerived: true },
      ),
    ).toEqual({
      searchNameArNormalized: "نعناع صريح",
      searchNameEnNormalized: "mint explicit",
      searchText: "blob صريح",
    });
  });

  it("refreshes from merged update state when source fields change", () => {
    const existing = {
      nameAr: "كمون",
      nameEn: "Cumin",
      brand: "عطارة",
      searchKeywords: "بهار",
    };
    const patch = { nameAr: "كمون حب", brand: null };

    expect(deriveProductSearchFields({ ...existing, ...patch })).toEqual({
      searchNameArNormalized: "كمون حب",
      searchNameEnNormalized: "cumin",
      searchText: "كمون حب cumin بهار",
    });
  });
});
