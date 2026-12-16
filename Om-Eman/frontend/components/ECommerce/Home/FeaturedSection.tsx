import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { getFeaturedProducts, getStoreProducts } from "@/lib/server/storeQueries";
import { FeaturedGrid } from "./FeaturedGrid";
import StoreCarousel from "./StoreCarousel";

const PAGE_SIZE = 4;

export const FeaturedSection = async () => {
  const [featured, latest, locale, t] = await Promise.all([
    getFeaturedProducts(),
    getStoreProducts({ sort: "newest", page: 1 }, 12),
    getLocale(),
    getTranslations("home.featured"),
  ]);

  if (!featured.ok && !latest.ok) {
    return (
      <section className="mx-auto max-w-6xl px-4">
        <ErrorState title={t("errorTitle")} body={t("errorBody")} />
      </section>
    );
  }

  const items = [...(featured.ok ? featured.data : []), ...(latest.ok ? latest.data : [])];
  const products = [...new Map(items.map((item) => [item.id, item])).values()].slice(0, 12);
  if (products.length === 0) {
    return (
      <section className="mx-auto max-w-6xl px-4">
        <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
      </section>
    );
  }

  return (
    <section id="featured" className="mx-auto max-w-6xl scroll-mt-32 space-y-3 px-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionHeading title={t("title")} subtitle={t("subtitle")} />
        <Link href="/products" className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-primary/10 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary">
          <SlidersHorizontal className="size-4" aria-hidden />{t("browse")}
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
        </Link>
      </div>
      <StoreCarousel kind="products">
        {Array.from({ length: Math.ceil(products.length / PAGE_SIZE) }, (_, page) => (
          <FeaturedGrid key={page} products={products.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)} locale={locale} />
        ))}
      </StoreCarousel>
    </section>
  );
};
