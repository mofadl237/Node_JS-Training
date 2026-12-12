import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/Badge";
import type { IOrderCustomer } from "@/interface";
import { orderCustomerName } from "@/lib/orderFormat";
import type { TLocale } from "@/lib/locale";
import OrderSectionCard from "./OrderSectionCard";

interface IProps {
  locale: TLocale;
  customer: IOrderCustomer;
}

const OrderCustomerCard = async ({ locale, customer }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders" });
  const name = orderCustomerName(customer, t("customer.noName"));

  return (
    <OrderSectionCard title={t("sections.customer")}>
      <div className="space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-lg font-semibold text-ink">{name}</p>
          {customer.isGuest ? <Badge variant="outline">{t("customer.guest")}</Badge> : null}
        </div>
        <div>
          <p className="text-ink-soft">{t("address.phone")}</p>
          <p className="font-semibold text-ink" dir="ltr">
            {customer.phone ?? t("notAvailable")}
          </p>
        </div>
      </div>
    </OrderSectionCard>
  );
};

export default OrderCustomerCard;
