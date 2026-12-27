import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/Badge";
import type { IOrderIncentiveSnapshot } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import { formatPriceAmount } from "@/lib/price";
import OrderSectionCard from "./OrderSectionCard";

interface IProps {
  locale: TLocale;
  incentive: IOrderIncentiveSnapshot | null;
}

const OrderIncentiveCard = async ({ locale, incentive }: IProps) => {
  const [t, tRoot] = await Promise.all([
    getTranslations({ locale, namespace: "dashboard.orders" }),
    getTranslations({ locale }),
  ]);

  if (!incentive) {
    return (
      <OrderSectionCard title={t("sections.incentives")}>
        <p className="text-sm text-ink-soft">{t("incentive.empty")}</p>
      </OrderSectionCard>
    );
  }

  const currency = tRoot("common.currencyEgp");
  const money = (value: string) => `${formatPriceAmount(value)} ${currency}`;
  const valueLabel = (
    type: string | null,
    value: string | null,
  ): string | null => {
    if (!type || value === null) return null;
    return type === "PERCENTAGE"
      ? t("incentive.typePercentage", { value })
      : t("incentive.typeFixed", { value, currency });
  };
  const applications = [
    { title: t("incentive.onlineProduct"), data: incentive.onlineProduct },
    { title: t("incentive.onlineShipping"), data: incentive.onlineShipping },
  ];

  return (
    <OrderSectionCard title={t("sections.incentives")}>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-ink-soft">{t("incentive.paymentMethod")}</dt>
          <dd className="font-semibold text-ink">{t(`paymentMethod.${incentive.paymentMethod}`)}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">{t("incentive.calculatedAt")}</dt>
          <dd className="font-semibold text-ink">{formatCairoDateTime(incentive.calculatedAt, locale)}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">{t("incentive.eligibleSubtotal")}</dt>
          <dd className="font-semibold text-ink">{money(incentive.eligibleProductSubtotal)}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">{t("incentive.couponDiscount")}</dt>
          <dd className="font-semibold text-ink">{money(incentive.couponDiscount)}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">{t("incentive.productDiscount")}</dt>
          <dd className="font-semibold text-ink">{money(incentive.onlinePaymentProductDiscount)}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">{t("incentive.shippingDiscount")}</dt>
          <dd className="font-semibold text-ink">{money(incentive.onlinePaymentShippingDiscount)}</dd>
        </div>
      </dl>
      <div className="space-y-2">
        {applications.map((application) => (
          <div key={application.title} className="space-y-1 rounded-sm border border-ink/10 p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-ink">{application.title}</p>
              <Badge variant={application.data.applied ? "accent" : "neutral"}>
                {t(application.data.applied ? "incentive.applied" : "incentive.notApplied")}
              </Badge>
            </div>
            <p className="text-ink-soft">{t(`incentive.reason.${application.data.reasonCode}`)}</p>
            <p className="text-ink-soft">
              {t("incentive.discountValue")}:{" "}
              {valueLabel(application.data.discountType, application.data.configuredValue) ?? t("notAvailable")}
            </p>
            <p className="font-semibold text-ink">{money(application.data.appliedAmount)}</p>
          </div>
        ))}
        <div className="space-y-1 rounded-sm border border-ink/10 p-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-ink">{incentive.coupon.shippingMode ? tRoot(`dashboard.promotions.shipping.${incentive.coupon.shippingMode}`) : t("incentive.coupon")}</p>
            <Badge variant={incentive.coupon.applied ? "accent" : "neutral"}>
              {t(`incentive.couponReason.${incentive.coupon.reasonCode}`)}
            </Badge>
          </div>
          <p className="text-ink-soft">
            {t("incentive.discountValue")}:{" "}
            {valueLabel(incentive.coupon.discountType, incentive.coupon.configuredValue) ?? t("notAvailable")}
          </p>
          <p className="font-semibold text-ink">{money(incentive.coupon.appliedAmount)}</p>
        </div>
        <div className="space-y-1 rounded-sm border border-ink/10 p-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-ink">{t("incentive.freeShipping")}</p>
            <Badge variant={incentive.freeShippingApplied ? "accent" : "neutral"}>
              {t(incentive.freeShippingApplied ? "incentive.applied" : "incentive.notApplied")}
            </Badge>
          </div>
          {incentive.freeShippingReason ? (
            <p className="text-ink-soft">
              {t(`incentive.freeShippingReason.${incentive.freeShippingReason}`)}
            </p>
          ) : null}
          <p className="font-semibold text-ink">{money(incentive.freeShippingDiscount)}</p>
        </div>
      </div>
    </OrderSectionCard>
  );
};

export default OrderIncentiveCard;
