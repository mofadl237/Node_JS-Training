"use client";

import { useTranslations } from "next-intl";
import { dashboardNavLinks } from "@/components/Dashboard/data/dashboardNavLinks";
import { Link, usePathname } from "@/i18n/navigation";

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
  const segments = pathname.split("/").filter(Boolean);

  // 2- handlers

  // 3- render
  return (
    <nav aria-label={t("breadcrumbLabel")} className="min-w-0 text-sm text-ink-soft">
      <ol className="flex min-w-0 items-center gap-2">
        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1;
          const labelKey = DASHBOARD_SEGMENT_LABELS.get(segment);
          const label = segment === "dashboard"
            ? t("breadcrumbHome")
            : labelKey
              ? tRoot(labelKey)
              : t("breadcrumbPage");
          const href = `/${segments.slice(0, index + 1).join("/")}`;
          return (
            <li key={href} className="flex min-w-0 items-center gap-2">
              {isLast ? (
                <span aria-current="page" className="truncate text-ink">
                  {label}
                </span>
              ) : (
                <Link
                  href={href}
                  className="truncate rounded-sm hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {label}
                </Link>
              )}
              {isLast ? null : <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default DashboardBreadcrumb;
