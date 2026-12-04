"use client";

import { useId, useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { TAdminProductsQuery } from "@/lib/adminProductsQuery";

const DASHBOARD_PRODUCT_SORT_BY_VALUES = [
  "nameAr",
  "nameEn",
  "slug",
  "productType",
  "status",
  "isFeatured",
  "publishedAt",
  "createdAt",
  "updatedAt",
] as const;

export type TDashboardProductSortBy = (typeof DASHBOARD_PRODUCT_SORT_BY_VALUES)[number];

const DEFAULT_DASHBOARD_PRODUCT_SORT_BY: TDashboardProductSortBy = "createdAt";

export interface IProductsToolbarLabels {
  searchLabel: string;
  searchPlaceholder: string;
  search: string;
  sortByLabel: string;
  sortOrderLabel: string;
  sortAsc: string;
  sortDesc: string;
  fields: Record<TDashboardProductSortBy, string>;
}

interface IProps {
  query: TAdminProductsQuery;
  labels: IProductsToolbarLabels;
}

const isSortBy = (value: string): value is TDashboardProductSortBy =>
  DASHBOARD_PRODUCT_SORT_BY_VALUES.some((field) => field === value);

const isSortOrder = (value: string): value is TAdminProductsQuery["sortOrder"] =>
  value === "asc" || value === "desc";

const SELECT_CLASS =
  "h-11 w-full rounded-sm border border-ink/15 bg-surface px-3 text-ink transition-colors focus:outline-2 focus:outline-offset-0 focus:outline-primary";

const ProductsToolbar = ({ query, labels }: IProps) => {
  const [search, setSearch] = useState(query.q ?? "");
  const [sortBy, setSortBy] = useState<TDashboardProductSortBy>(
    isSortBy(query.sortBy) ? query.sortBy : DEFAULT_DASHBOARD_PRODUCT_SORT_BY,
  );
  const [sortOrder, setSortOrder] = useState<TAdminProductsQuery["sortOrder"]>(query.sortOrder);
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = useId();

  const pushQuery = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    params.delete("page");
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = search.trim();
    pushQuery((params) => {
      if (q) params.set("q", q);
      else params.delete("q");
    });
  };

  const handleSortByChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    if (!isSortBy(value)) return;
    setSortBy(value);
    pushQuery((params) => params.set("sortBy", value));
  };

  const handleSortOrderChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    if (!isSortOrder(value)) return;
    setSortOrder(value);
    pushQuery((params) => params.set("sortOrder", value));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-3 rounded-md border border-ink/10 bg-surface p-4 xl:grid-cols-[minmax(0,1fr)_minmax(12rem,0.5fr)_minmax(9rem,0.3fr)_auto] xl:items-end"
    >
      <div className="space-y-1">
        <label htmlFor={`${id}-search`} className="block text-sm font-semibold text-ink">
          {labels.searchLabel}
        </label>
        <Input
          id={`${id}-search`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={labels.searchPlaceholder}
        />
      </div>
      <div className="space-y-1">
        <label htmlFor={`${id}-sort-by`} className="block text-sm font-semibold text-ink">
          {labels.sortByLabel}
        </label>
        <select
          id={`${id}-sort-by`}
          value={sortBy}
          onChange={handleSortByChange}
          className={SELECT_CLASS}
        >
          {DASHBOARD_PRODUCT_SORT_BY_VALUES.map((field) => (
            <option key={field} value={field}>
              {labels.fields[field]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <label htmlFor={`${id}-sort-order`} className="block text-sm font-semibold text-ink">
          {labels.sortOrderLabel}
        </label>
        <select
          id={`${id}-sort-order`}
          value={sortOrder}
          onChange={handleSortOrderChange}
          className={SELECT_CLASS}
        >
          <option value="asc">{labels.sortAsc}</option>
          <option value="desc">{labels.sortDesc}</option>
        </select>
      </div>
      <Button type="submit" size="sm" isLoading={isPending} className="w-full xl:w-auto">
        {labels.search}
      </Button>
    </form>
  );
};

export default ProductsToolbar;
