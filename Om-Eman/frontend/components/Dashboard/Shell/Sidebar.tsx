"use client";

import { memo } from "react";
import { ChevronsLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { dashboardNavLinks } from "@/components/Dashboard/data/dashboardNavLinks";
import type { IEmployee } from "@/interface";
import { canAccess } from "@/lib/dashboardRoles";
import { cn } from "@/lib/utils";
import SidebarItem from "./SidebarItem";

interface IProps {
  employee: IEmployee;
  isCollapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
  className?: string;
}

const Sidebar = ({ employee, isCollapsed = false, onToggle, onNavigate, className }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.shell");
  const tRole = useTranslations("dashboard.roles");
  const pathname = usePathname();
  const links = dashboardNavLinks.filter(
    (link) => link.isAvailable && canAccess(employee.role, link),
  );

  // 2- handlers
  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  // 3- render
  return (
    <aside
      className={cn(
        "flex h-full min-h-0 w-full flex-col gap-5 bg-surface p-4 shadow-rest motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-out lg:w-64",
        isCollapsed && "w-20 lg:w-20",
        className,
      )}
    >
      <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-on-primary"
        >
          OE
        </span>
        {isCollapsed ? null : (
          <p className="min-w-0 truncate font-display text-base font-bold text-ink">
            {t("brandName")}
          </p>
        )}
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label={isCollapsed ? t("expandSidebar") : t("collapseSidebar")}
            className="ms-auto grid size-9 shrink-0 place-items-center rounded-sm text-ink-soft hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ChevronsLeft
              aria-hidden="true"
              className={cn(
                "size-5 transition-transform duration-200 ease-out motion-reduce:transition-none",
                isCollapsed ? "rotate-180 rtl:rotate-0" : "rtl:rotate-180",
              )}
            />
          </button>
        ) : null}
      </div>

      <nav aria-label={t("navigationLabel")} className="min-h-0 min-w-0 flex-1 overflow-y-auto p-1">
        <ul className="space-y-1">
          {links.map((link) => (
            <SidebarItem
              key={link.id}
              link={link}
              isActive={isActive(link.href)}
              isCollapsed={isCollapsed}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </nav>

      {isCollapsed ? null : (
        <p className="mt-auto rounded-sm bg-surface-2 p-3 text-xs leading-relaxed text-ink-soft">
          {t("roleHint", { role: tRole(employee.role) })}
        </p>
      )}
    </aside>
  );
};

export default memo(Sidebar);
