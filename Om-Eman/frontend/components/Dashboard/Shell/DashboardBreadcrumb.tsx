"use client";

import { useTranslations } from "next-intl";
import { dashboardNavLinks } from "@/components/Dashboard/data/dashboardNavLinks";
import { Link, usePathname } from "@/i18n/navigation";
import { buildDashboardBreadcrumbs } from "@/lib/dashboardBreadcrumb";

const DASHBOARD_SEGMENT_LABELS = new Map(
  dashboardNavLinks.map((link) => {
    const [segment] = link.href.split("/").filter(Boolean).slice(-1);
    return [segment ?? "", link.labelKey] as const;
  }),
);

const DashboardBreadcrumb = () => {
  // 1- state
  const t = useTranslations("dashboard.shell");
  const tRoot = useTranslations();
  const pathname = usePathname();
  const segmentLabels = new Map(
    [...DASHBOARD_SEGMENT_LABELS].map(([segment, key]) => [segment, tRoot(key)] as const),
  );
  const items = buildDashboardBreadcrumbs(pathname, segmentLabels, {
    home: t("breadcrumbHome"),
    page: t("breadcrumbPage"),
    products: t("breadcrumbProducts"),
    packages: t("breadcrumbPackages"),
    categories: t("breadcrumbCategories"),
    settings: t("breadcrumbSettings"),
    images: t("breadcrumbImages"),
    orders: t("breadcrumbOrders"),
    payments: t("breadcrumbPayments"),
    newProduct: t("breadcrumbNew"),
    editProduct: t("breadcrumbEdit"),
    newPackage: t("breadcrumbNewPackage"),
    editPackage: t("breadcrumbEditPackage"),
  });

  // 2- handlers

  // 3- render
  return (
    <nav aria-label={t("breadcrumbLabel")} className="min-w-0 text-sm text-ink-soft">
      <ol className="flex min-w-0 items-center gap-2">
        {items.map((item, index) => (
          <li key={`${item.href}:${index}`} className="flex min-w-0 items-center gap-2">
            {item.isLast ? (
              <span aria-current="page" className="truncate text-ink">
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="truncate rounded-sm hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {item.label}
              </Link>
            )}
            {item.isLast ? null : <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default DashboardBreadcrumb;
