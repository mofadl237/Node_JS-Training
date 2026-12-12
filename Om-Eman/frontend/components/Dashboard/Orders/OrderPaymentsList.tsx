import { getTranslations } from "next-intl/server";
import type { IOrderPayment, IOrderSummary, TEmployeeRole } from "@/interface";
import type { TOrderContactItem } from "@/interface/dashboardOrder";
import { canReviewPayments } from "@/lib/dashboardRoles";
import type { TLocale } from "@/lib/locale";
import { getOrderWhatsAppMessage } from "@/lib/orderWhatsAppMessage";
import OrderPaymentCard from "./OrderPaymentCard";
import PaymentReviewTarget from "./Actions/PaymentReviewTarget";
import OrderSectionCard from "./OrderSectionCard";

interface IProps {
  locale: TLocale;
  role: TEmployeeRole;
  order: IOrderSummary;
  payments: IOrderPayment[];
  items: TOrderContactItem[];
  phone: string | null;
}

const OrderPaymentsList = async ({ locale, role, order, payments, items, phone }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders" });

  if (!canReviewPayments(role)) {
    return (
      <OrderSectionCard title={t("sections.payments")}>
        <div className="rounded-sm bg-surface-2 p-4 text-sm">
          <p className="font-semibold text-ink">{t("payments.staffBlockedTitle")}</p>
          <p className="text-ink-soft">{t("payments.staffBlockedBody")}</p>
        </div>
      </OrderSectionCard>
    );
  }

  const confirmationAction = await getOrderWhatsAppMessage({ locale, phone, order, items }, true);
  const channel = order.incentiveSnapshot?.onlinePaymentChannel;
  const methodLabel = order.incentiveSnapshot?.onlinePaymentMethodLabel;

  return (
    <OrderSectionCard title={t("sections.payments")}>
      {payments.length === 0 ? (
        <p className="text-sm text-ink-soft">{t("payments.empty")}</p>
      ) : (
        <>
          <ul className="grid gap-3 lg:grid-cols-2">
            {payments.map((payment) => (
              <OrderPaymentCard key={payment.id} locale={locale} role={role} orderStatus={order.status}
                payment={payment} channel={channel} methodLabel={methodLabel} confirmationAction={confirmationAction} />
            ))}
          </ul>
          <PaymentReviewTarget />
        </>
      )}
    </OrderSectionCard>
  );
};

export default OrderPaymentsList;
