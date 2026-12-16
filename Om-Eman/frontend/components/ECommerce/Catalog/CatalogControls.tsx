"use client";

import { useState, useTransition, type FormEvent } from "react";
import { ArrowDownUp, SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { catalogParams, normalizeCatalogSearchParams, type INormalizedCatalogQuery } from "@/lib/catalogQuery";

interface IProps {
  query: INormalizedCatalogQuery;
}

export default function CatalogControls({ query }: IProps) {
  const t = useTranslations("catalog");
  const common = useTranslations("common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [invalid, setInvalid] = useState(false);
  const count = [query.inStock, query.featured, query.minPrice !== undefined, query.maxPrice !== undefined].filter(Boolean).length;
  const [open, setOpen] = useState(count > 0);

  const navigate = (params: URLSearchParams) => {
    params.set("page", "1");
    const next = normalizeCatalogSearchParams(Object.fromEntries(params));
    if (next.minPrice !== undefined && next.maxPrice !== undefined && next.minPrice > next.maxPrice) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    startTransition(() => router.push(`/products?${catalogParams(next)}`, { scroll: false }));
  };

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = catalogParams(query);
    const data = new FormData(event.currentTarget);
    for (const key of ["minPrice", "maxPrice", "inStock", "featured"]) {
      params.set(key, String(data.get(key) ?? ""));
    }
    navigate(params);
  };

  return (
    <div className="space-y-3 border-t border-ink/10 pt-3" aria-busy={pending}>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant={open ? "primary" : "soft"} className="px-3 text-sm" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="catalog-options">
          <SlidersHorizontal className="size-4" aria-hidden /> {t("filters")} {count || null}
        </Button>
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md bg-paper px-3 text-sm text-ink sm:max-w-xs">
          <ArrowDownUp className="size-4 shrink-0 text-primary" aria-hidden />
          <select
            aria-label={t("sort")}
            className="h-full min-w-0 flex-1 cursor-pointer bg-paper"
            defaultValue={query.sort}
            onChange={(event) => {
              const params = catalogParams(query);
              params.set("sort", event.target.value);
              navigate(params);
            }}
          >
            <option value="newest">{t("sortNewest")}</option>
            <option value="price_asc">{t("sortPriceAsc")}</option>
            <option value="price_desc">{t("sortPriceDesc")}</option>
            <option value="name">{t("sortName")}</option>
          </select>
        </label>
        {count || query.category || query.subcategory || query.sort !== "newest" ? (
          <Link href="/products" className="ms-auto inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary hover:underline">{t("clearFilters")}</Link>
        ) : null}
      </div>
      <form id="catalog-options" hidden={!open} onSubmit={apply} className="space-y-2 motion-safe:animate-fade-up">
        <div className="grid grid-cols-2 items-end gap-3 text-sm font-medium text-ink lg:grid-cols-[1fr_1fr_auto_auto_auto]">
          {(["minPrice", "maxPrice"] as const).map((key) => (
            <label key={key} className="min-w-0 space-y-1">
              <span>{t(key)} ({common("currencyEgp")})</span>
              <Input name={key} type="number" inputMode="decimal" min={0} max={1000000} step="0.0001" defaultValue={query[key]} onChange={() => setInvalid(false)} />
            </label>
          ))}
          {(["inStock", "featured"] as const).map((key) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-2">
              <input name={key} value="true" type="checkbox" defaultChecked={query[key]} className="size-5 accent-primary" />{t(key)}
            </label>
          ))}
          <Button type="submit" className="col-span-2 lg:col-span-1" isLoading={pending}>{t("apply")}</Button>
        </div>
        {invalid ? <p role="alert" className="text-sm text-danger">{t("invalidRange")}</p> : null}
      </form>
    </div>
  );
}
