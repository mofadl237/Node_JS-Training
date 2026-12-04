"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import Sheet from "@/components/ui/Sheet";
import { useSidebarState } from "@/hooks/useSidebarState";
import type { IEmployee } from "@/interface";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

interface IProps {
  employee: IEmployee;
  children: ReactNode;
}

const DashboardShell = ({ employee, children }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.shell");
  const { isCollapsed, toggle } = useSidebarState();

  // 2- handlers

  // 3- render
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <Sheet
        title={t("navigationTitle")}
        closeLabel={t("closeNavigation")}
        trigger={(triggerProps) => <Topbar employee={employee} menuTriggerProps={triggerProps} />}
      >
        {({ close }) => <Sidebar employee={employee} isCollapsed={false} onNavigate={close} />}
      </Sheet>
      <div className="mx-auto flex w-full max-w-[1600px] items-start">
        <Sidebar
          employee={employee}
          isCollapsed={isCollapsed}
          onToggle={toggle}
          className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] lg:flex"
        />
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
};

export default DashboardShell;
