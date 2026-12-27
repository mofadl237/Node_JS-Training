import { getTranslations } from "next-intl/server";
import type { IOrderSummary } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import { formatPriceAmount } from "@/lib/price";
import { cn } from "@/lib/utils";
import OrderSectionCard from "./OrderSectionCard";

interface IProps {
  locale: TLocale;
  order: IOrderSummary;
}

const OrderTotalsCard = async ({ locale, order }: IProps) => {
  const [t, tRoot] = await Promise.all([
    getTranslations({ locale, namespace: "dashboard.orders" }),
    getTranslations({ locale }),
  ]);
  const currency = tRoot("common.currencyEgp");
  const money = (value: string) => `${formatPriceAmount(value)} ${currency}`;

  const rows = [
    { label: t("totals.subtotal"), value: money(order.subtotal) },
    { label: t("totals.couponDiscount"), value: money(order.couponDiscount) },
    ...(Number(order.shippingCouponDiscount) > 0 ? [{ label: tRoot("checkout.shippingCouponDiscount"), value: money(order.shippingCouponDiscount ?? "0") }] : []),
    { label: t("totals.onlineProductDiscount"), value: money(order.onlinePaymentProductDiscount) },
    { label: t("totals.onlineShippingDiscount"), value: money(order.onlinePaymentShippingDiscount) },
    { label: t("totals.freeShippingDiscount"), value: money(order.freeShippingDiscount) },
    { label: t("totals.discountTotal"), value: money(order.discountTotal) },
    { label: t("totals.originalShipping"), value: money(order.originalShippingTotal) },
    { label: t("totals.shipping"), value: money(order.shippingTotal) },
    { label: t("totals.savings"), value: money(order.totalSavings) },
  ];

  return (
    <OrderSectionCard title={t("sections.totals")}>
      <dl className="divide-y divide-ink/10 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-2">
            <dt className="text-ink-soft">{row.label}</dt>
            <dd className="whitespace-nowrap font-semibold text-ink">{row.value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="font-display text-lg text-ink">{t("totals.grandTotal")}</dt>
          <dd className="whitespace-nowrap font-display text-lg text-primary">
            {money(order.grandTotal)}
          </dd>
        </div>
      </dl>
      <div className={cn("grid gap-2 text-xs text-ink-soft sm:grid-cols-2")}>
        {order.pricingConfigVersion ? (
          <p>
            {t("totals.pricingVersion")}: <span dir="ltr">{order.pricingConfigVersion}</span>
          </p>
        ) : null}
        {order.pricingSnapshotAt ? (
          <p>
            {t("totals.snapshotAt")}: {formatCairoDateTime(order.pricingSnapshotAt, locale)}
          </p>
        ) : null}
      </div>
    </OrderSectionCard>
  );
};

export default OrderTotalsCard;
