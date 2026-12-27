"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { IDashboardNavLink } from "@/interface";
import { cn } from "@/lib/utils";
import NewOrdersBadge from "./NewOrdersBadge";

interface IProps {
  link: IDashboardNavLink;
  isActive: boolean;
  isCollapsed: boolean;
  onNavigate?: () => void;
}

const SidebarItem = ({ link, isActive, isCollapsed, onNavigate }: IProps) => {
  // 1- state
  const t = useTranslations();
  const Icon = link.icon;
  const label = t(link.labelKey);

  // 2- handlers

  // 3- render
  return (
    <li className="relative">
      <Link
        href={link.href}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        title={isCollapsed ? label : undefined}
        className={cn(
          "flex h-11 items-center gap-3 rounded-sm px-3 text-sm font-semibold text-ink-soft hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition-[background-color,color,transform] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]",
          isActive && "bg-primary/10 text-primary",
          isCollapsed && "justify-center px-0",
        )}
      >
        <Icon aria-hidden="true" className="size-5 shrink-0" />
        {isCollapsed ? null : <span className="truncate">{label}</span>}
        {link.id === "orders" && <NewOrdersBadge collapsed={isCollapsed} />}
      </Link>
    </li>
  );
};

export default memo(SidebarItem);
