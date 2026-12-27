import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { IEmployee } from "@/interface";
import { canSeeFinances } from "@/lib/dashboardRoles";
import MonthlyOverview from "../Overview/MonthlyOverview";
import NewOrdersBadge from "./NewOrdersBadge";

interface IProps {
  employee: IEmployee;
}

const DashboardOverview = ({ employee }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.overview");

  // 2- handlers

  // 3- render
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-primary">{t("eyebrow")}</p>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          {t("welcome", { name: employee.fullName })}
        </h1>
      </header>

      <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
        <Link href="/dashboard/orders?status=RECEIVED" className="inline-flex min-h-11 items-center gap-3 rounded-full bg-surface px-5 text-primary shadow-rest transition-shadow hover:shadow-hover">
          {t("newOrders")} <NewOrdersBadge />
        </Link>
        <Link href="/dashboard/orders" className="p-2 hover:text-primary">{t("allOrders")}</Link>
        <Link href="/" className="ms-auto p-2 text-ink-soft hover:text-primary">{t("storeLink")}</Link>
      </div>
      {canSeeFinances(employee.role) && <MonthlyOverview />}
    </section>
  );
};

export default DashboardOverview;
