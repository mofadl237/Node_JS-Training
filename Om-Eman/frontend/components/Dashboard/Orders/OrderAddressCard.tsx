import { getTranslations } from "next-intl/server";
import type { IOrderAddress } from "@/interface";
import type { TLocale } from "@/lib/locale";
import OrderSectionCard from "./OrderSectionCard";

interface IProps {
  locale: TLocale;
  address: IOrderAddress | null;
}

const OrderAddressCard = async ({ locale, address }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders" });

  if (!address) {
    return (
      <OrderSectionCard title={t("sections.address")}>
        <p className="text-sm text-ink-soft">{t("address.missing")}</p>
      </OrderSectionCard>
    );
  }

  const rows = [
    { label: t("address.recipient"), value: address.recipientName },
    { label: t("address.phone"), value: address.phone, ltr: true },
    { label: t("address.governorate"), value: address.governorate },
    { label: t("address.city"), value: address.city },
    { label: t("address.district"), value: address.district },
    { label: t("address.street"), value: address.street },
    { label: t("address.building"), value: address.building },
    { label: t("address.floor"), value: address.floor },
    { label: t("address.landmark"), value: address.landmark },
  ];

  return (
    <OrderSectionCard title={t("sections.address")}>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-ink-soft">{row.label}</dt>
            <dd className="font-semibold text-ink" dir={row.ltr ? "ltr" : undefined}>
              {row.value ?? t("notAvailable")}
            </dd>
          </div>
        ))}
      </dl>
    </OrderSectionCard>
  );
};

export default OrderAddressCard;
