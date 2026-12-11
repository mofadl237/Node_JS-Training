"use client";

import { useEffect, useState } from "react";
import type { TSelectorKind } from "@/interface";
import type { TLocale } from "@/lib/locale";
import { useGetAdminProductsQuery } from "@/store/dashboardApi";
import {
  useGetAdminCategoriesQuery,
  useGetAdminSubcategoriesQuery,
} from "@/store/dashboardCatalogEndpoints";
import { useGetAdminProductPackagesQuery } from "@/store/dashboardPackageEndpoints";

export interface ISelectorOption {
  id: string;
  label: string;
}

const LIMIT = 10;
const DEBOUNCE_MS = 300;

const pickName = (locale: TLocale, ar: string | null, en: string | null): string =>
  (locale === "ar" ? ar ?? en : en ?? ar) ?? "";

const useDebounced = (value: string): string => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [value]);
  return debounced;
};

// One search box per selector kind: only the active kind's query runs.
export const useSelectorSearch = (kind: TSelectorKind, rawQuery: string, locale: TLocale) => {
  const q = useDebounced(rawQuery.trim()) || undefined;
  const args = { q, limit: LIMIT };
  const products = useGetAdminProductsQuery(args, { skip: kind !== "product" });
  const packages = useGetAdminProductPackagesQuery(args, { skip: kind !== "package" });
  const categories = useGetAdminCategoriesQuery(args, { skip: kind !== "category" });
  const subcategories = useGetAdminSubcategoriesQuery(args, { skip: kind !== "subcategory" });

  const active = { product: products, package: packages, category: categories, subcategory: subcategories }[kind];
  const rows = active.data?.data ?? [];
  const items: ISelectorOption[] = rows.map((row) => {
    if ("sku" in row) {
      const name = pickName(locale, row.nameAr, row.nameEn);
      return { id: row.id, label: name ? `${row.sku} · ${name}` : row.sku };
    }
    return { id: row.id, label: pickName(locale, row.nameAr, row.nameEn) || row.id };
  });
  return { items, isLoading: active.isFetching, isError: active.isError };
};
