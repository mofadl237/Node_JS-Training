import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { IEmployee } from "@/interface";

interface IProps {
  employee: IEmployee;
}

const DashboardOverview = ({ employee }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.overview");
  const tRole = useTranslations("dashboard.roles");

  // 2- handlers

  // 3- render
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-primary">{t("eyebrow")}</p>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          {t("welcome", { name: employee.fullName })}
        </h1>
        <p className="text-sm text-ink-soft">{t("subtitle")}</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-lg bg-surface p-5 shadow-rest">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
            {t("roleLabel")}
          </p>
          <p className="mt-2 font-display text-lg font-bold text-ink">{tRole(employee.role)}</p>
        </article>
        <article className="rounded-lg bg-surface p-5 shadow-rest">
          <p className="font-display text-lg font-bold text-ink">{t("availabilityTitle")}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("availabilityBody")}</p>
          <Link
            href="/"
            className="mt-4 inline-flex h-9 items-center rounded-sm bg-surface-2 px-4 text-sm font-semibold text-ink hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t("storeLink")}
          </Link>
        </article>
      </div>
    </section>
  );
};

export default DashboardOverview;
