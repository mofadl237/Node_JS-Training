import { Banknote, Boxes, CircleDollarSign, HandCoins, Store, Truck, Users, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { TAdminOverview } from "@/validation/adminOverview";
import CostReview from "./CostReview";

interface IProps { data: TAdminOverview }

const format = (value: string) => {
  const [whole, fraction] = value.split(".");
  const digits = fraction?.replace(/0+$/, "");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${digits ? `.${digits.padEnd(2, "0")}` : ""}`;
};

const OverviewFigures = ({ data }: IProps) => {
  const t = useTranslations("dashboard.overview");
  const incomplete = data.incomplete > 0;
  const estimate = data.estimates > 0;
  const missingShipping = data.unpricedShipping + data.missingCost;
  const metrics = [
    { key: "sales", icon: Banknote, style: "bg-card-1" },
    { key: "cost", icon: Boxes, style: "bg-card-3" },
    { key: "profit", icon: CircleDollarSign, style: "bg-card-2" },
    { key: "expenses", icon: HandCoins, style: "bg-surface" },
    { key: "afterExpenses", icon: CircleDollarSign, style: "bg-primary/10" },
    { key: "partner", icon: Users, style: "bg-card-4" },
    { key: "owner", icon: Wallet, style: "bg-card-1" },
    { key: "netOwner", icon: Wallet, style: "bg-primary text-on-primary" },
  ] as const;
  const panels = [
    { title: "collections", icon: Wallet, keys: ["total", "online", "cod", "receiptCount", "purchases", "expenses", "externalSales", "externalProfit"] },
    { title: "breakdown", icon: HandCoins, keys: ["gross", "discounts", "coupons", "sales", "cost", "profit", "expenses", "afterExpenses", "partner", "owner", "shippingCoupons", "shipping", "freightCost", "netOwner"] },
    { title: "activity", icon: Store, keys: ["orders", "shipments", "delivered", "canceled", "branchShipping", "pickups", "pickupCustomers", "pickupTotal"] },
  ] as const;

  const figure = (key: Exclude<keyof TAdminOverview, "gaps">) => {
    const value = data[key];
    const partial = incomplete && ["cost", "profit"].includes(key);
    const net = key === "netOwner";
    if ((partial && !data.readyOrders) || (incomplete && ["afterExpenses", "partner", "owner", "netOwner"].includes(key))) return <small className="text-sm">{t("review.awaitCosts")}</small>;
    if (missingShipping && (key === "freightCost" || net)) return <small className="text-sm">{t("review.awaitFreight")}</small>;
    if (typeof value === "number") return value;
    return <><bdi dir="ltr">{format(value)}</bdi> <small className="text-xs font-normal">{data.currency}</small>
      {partial && <small className="block text-xs font-normal">{t("review.partial", { count: data.readyOrders })}</small>}</>;
  };

  return (
    <div className="animate-fade-up space-y-5 tabular-nums">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(({ key, icon: Icon, style }) => (
          <article key={key} className={cn("rounded-lg p-4 shadow-rest transition-all hover:shadow-hover motion-safe:hover:-translate-y-1 sm:p-5", style)}>
            <Icon aria-hidden className={cn("mb-4 size-6", key !== "netOwner" && "text-primary")} />
            <h2 className="text-sm font-semibold">{t(key)} {key === "netOwner" && estimate && !missingShipping && !incomplete && t("estimated")}</h2>
            <p className="mt-2 text-xl font-bold [overflow-wrap:anywhere] sm:text-2xl">{figure(key)}</p>
          </article>
        ))}
      </section>
      <div className="space-y-2 text-sm leading-relaxed text-ink-soft">
        <p>{t("basis", { rate: data.sharePercent })}</p>
        {incomplete && <p role="alert" className="rounded-md bg-danger/10 p-3 text-danger">{t("incomplete", { count: data.incomplete })}</p>}
        {estimate && <p>{t("estimate", { count: data.estimates })}</p>}
        {missingShipping > 0 && <p>{t("missingShipping", { count: missingShipping })}</p>}
      </div>
      <CostReview data={data} />
      <section className="rounded-lg bg-linear-to-br from-primary to-primary/90 p-5 text-on-primary shadow-hover">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Truck aria-hidden />{t("live")}</h2>
          <Link href="/dashboard/payments" className="rounded-full bg-on-primary/15 px-4 py-2 text-sm transition-colors hover:bg-on-primary/25">{t("payments")}</Link>
        </div>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {(["outstanding", "awaitingSettlement", "inTransitCod", "inTransit"] as const).map((key) => (
            <div key={key}><dt className="text-sm opacity-90">{t(key)}</dt><dd className="mt-1 text-xl font-bold">{figure(key)}</dd></div>
          ))}
        </dl>
      </section>
      <div className="grid items-start gap-4 xl:grid-cols-3">
        {panels.map(({ title, keys, icon: Icon }) => (
          <section key={title} className="rounded-lg bg-surface p-5 shadow-rest">
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold"><Icon aria-hidden className="size-5 text-primary" />{t(title)}</h2>
            <dl className="divide-y divide-ink/10 text-sm">
              {keys.map((key) => (
                <div key={key} className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-ink-soft">{t(key)}</dt><dd className="font-semibold">{figure(key)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
};

export default OverviewFigures;
