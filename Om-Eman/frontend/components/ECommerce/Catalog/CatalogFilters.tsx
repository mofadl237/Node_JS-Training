import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickLocalized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import { catalogParams, type INormalizedCatalogQuery } from "@/lib/catalogQuery";
import type { IStoreCategoryNode } from "@/interface";
import CatalogControls from "./CatalogControls";

interface IProps {
  locale: string;
  query: INormalizedCatalogQuery;
  categories: IStoreCategoryNode[] | null;
  categoriesError: boolean;
}

export const CatalogFilters = async ({ locale, query, categories, categoriesError }: IProps) => {
  const t = await getTranslations("catalog");
  const active = categories?.find((category) => category.slug === query.category);
  const rows = [
    { field: "category", label: t("category"), all: t("allCategories"), items: categories ?? [] },
    { field: "subcategory", label: t("subcategory"), all: t("allSubcategories"), items: active?.subcategories ?? [] },
  ] as const;

  return (
    <div className="space-y-3 rounded-xl border border-ink/10 bg-surface p-3 shadow-rest sm:p-5">
      {categoriesError ? <p className="text-sm text-danger">{t("filtersError")}</p> : null}
      {rows.map(({ field, label, all, items }) => {
        if (!items.length) return null;
        const links = items.map((item) => ({
          slug: item.slug,
          name: pickLocalized(locale, item.nameAr, item.nameEn) ?? item.nameAr,
          count: item.productsCount,
        }));
        return (
          <nav key={field} aria-label={label} className="flex snap-x gap-2 overflow-x-auto p-1 [scrollbar-width:thin]">
            {[{ slug: "", name: all, count: null }, ...links].map(({ slug, name, count }) => {
              const selected = (query[field] ?? "") === slug;
              const params = catalogParams({ ...query, page: 1, subcategory: undefined, [field]: slug });
              return (
                <Link
                  key={slug}
                  href={`/products?${params}`}
                  scroll={false}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
                    selected ? "bg-primary text-on-primary shadow-rest" : "bg-surface-2 text-ink hover:bg-primary/15",
                  )}
                >
                  {name}
                  {count !== null ? <span className="text-xs tabular-nums opacity-80">{count}</span> : null}
                </Link>
              );
            })}
          </nav>
        );
      })}
      <CatalogControls query={query} />
    </div>
  );
};
