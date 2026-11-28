"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { LogOut, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAdminLogout } from "@/hooks/useAdminLogout";
import type { IEmployee } from "@/interface";
import { cn } from "@/lib/utils";

interface IProps {
  employee: IEmployee;
}

const EmployeeMenu = ({ employee }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.shell");
  const tRole = useTranslations("dashboard.roles");
  const { logout, isLoggingOut } = useAdminLogout();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // 2- handlers
  const close = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  const signOut = useCallback(() => {
    close();
    void logout();
  }, [close, logout]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target)) return;
      const menu = document.getElementById(menuId);
      if (menu?.contains(target)) return;
      setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [close, isOpen, menuId]);

  // 3- render
  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={t("employeeMenu")}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls={isOpen ? menuId : undefined}
        className="inline-flex h-10 max-w-40 items-center gap-2 rounded-sm bg-surface px-2.5 text-sm font-semibold text-ink shadow-rest hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <UserRound aria-hidden="true" className="size-5 shrink-0 text-primary" />
        <span className="hidden truncate sm:block">{employee.fullName}</span>
      </button>
      {isOpen ? (
        <div
          id={menuId}
          role="menu"
          aria-label={t("employeeMenu")}
          className="absolute end-0 top-full z-50 mt-2 w-56 rounded-md bg-surface p-3 shadow-floating"
        >
          <p className="truncate text-sm font-semibold text-ink">{employee.fullName}</p>
          <p className="mt-1 truncate text-xs text-ink-soft">{employee.email}</p>
          <p className="mt-2 text-xs font-semibold text-primary">{tRole(employee.role)}</p>
          <button
            type="button"
            role="menuitem"
            onClick={signOut}
            disabled={isLoggingOut}
            className={cn(
              "mt-3 flex h-9 w-full items-center gap-2 rounded-sm px-3 text-sm font-semibold text-ink hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              isLoggingOut && "opacity-50",
            )}
          >
            <LogOut aria-hidden="true" className="size-4" />
            {t("signOut")}
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default EmployeeMenu;
