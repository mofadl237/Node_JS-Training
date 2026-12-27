"use client";

import { Suspense } from "react";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/shared/LocaleSwitcher";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import type { IEmployee, ISheetTriggerProps } from "@/interface";
import DashboardBreadcrumb from "./DashboardBreadcrumb";
import EmployeeMenu from "./EmployeeMenu";
import NewOrdersBadge from "./NewOrdersBadge";

interface IProps {
  employee: IEmployee;
  menuTriggerProps: ISheetTriggerProps;
}

const Topbar = ({ employee, menuTriggerProps }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.shell");

  // 2- handlers

  // 3- render
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1600px] items-center gap-3 px-4 py-3">
        <button
          {...menuTriggerProps}
          type="button"
          aria-label={t("openNavigation")}
          className="relative grid size-10 shrink-0 place-items-center rounded-sm bg-surface text-ink shadow-rest lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Menu aria-hidden="true" className="size-5" />
          <NewOrdersBadge collapsed />
        </button>
        <div className="min-w-0 flex-1">
          <DashboardBreadcrumb />
        </div>
        <div className="flex shrink-0 items-center gap-2" data-dashboard-popover="">
          <div className="hidden sm:block">
            <Suspense fallback={<div className="size-10 rounded-sm bg-surface-2" aria-hidden="true" />}>
              <LocaleSwitcher />
            </Suspense>
          </div>
          <ThemeSwitcher />
          <EmployeeMenu employee={employee} />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
