import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireEmployee } from "@/lib/server/requireEmployee";
import type { TOwnerPage } from "@/lib/server/ownerMetadata";
import Expenses from "./Expenses";
import Inventory from "./Inventory";
import Employees from "./Employees";
import Campaigns from "../Campaigns/Campaigns";

interface IProps { page: TOwnerPage }

const OwnerSection = async ({ page }: IProps) => {
  const employee = await requireEmployee();
  if (employee.role !== "OWNER") notFound();
  await connection();
  const t = await getTranslations("dashboard");
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  return (
    <section className="animate-fade-up space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold text-primary">{t("operations.owner")}</p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{t(`nav.${page}`)}</h1>
        <p className="max-w-3xl leading-relaxed text-ink-soft">{t(`operations.${page}.intro`)}</p>
      </header>
      {page === "employees" && <Employees />}
      {page === "expenses" && <Expenses today={today} />}
      {page === "inventory" && <Inventory today={today} />}
      {page === "campaigns" && <Campaigns />}
    </section>
  );
};

export default OwnerSection;
