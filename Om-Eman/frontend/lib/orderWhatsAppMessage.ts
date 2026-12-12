import "server-only";

import { getTranslations } from "next-intl/server";
import type { TOrderContactItem, IOrderSummary } from "@/interface/dashboardOrder";
import type { TLocale } from "@/lib/locale";
import { pickLocalized } from "@/lib/localized";
import { buildCustomerWhatsAppUrl } from "@/lib/whatsapp";

interface IOrderMessageContext {
  locale: TLocale;
  phone: string | null;
  order: Pick<IOrderSummary, "orderNumber" | "grandTotal" | "paymentStatus" | "status">;
  items?: readonly TOrderContactItem[];
}

export async function getOrderWhatsAppMessage({ locale, phone, order, items = [] }: IOrderMessageContext, isConfirmation = false) {
  const t = await getTranslations({ locale });
  const itemLines = items.map((item) => {
    const product = pickLocalized(locale, item.productNameArSnapshot, item.productNameEnSnapshot) ?? item.productNameArSnapshot;
    const pack = pickLocalized(locale, item.packageNameArSnapshot, item.packageNameEnSnapshot);
    const name = pack && pack !== product ? `${product} — ${pack}` : product;
    return t("dashboard.orders.whatsapp.itemLine", { quantity: item.quantity, name });
  });

  const text = t(isConfirmation ? "dashboard.orders.whatsapp.confirmationMessage" : "dashboard.orders.whatsapp.orderMessage", {
    orderNumber: order.orderNumber,
    amount: order.grandTotal,
    currency: t("common.currencyEgp"),
    status: t(`track.status.${order.status}`),
    paymentStatus: t(`track.paymentStatus.${isConfirmation ? "CONFIRMED" : order.paymentStatus}`),
    items: itemLines.length ? itemLines.join("\n") : t("dashboard.orders.whatsapp.itemsUnavailable"),
  });
  const href = buildCustomerWhatsAppUrl(phone, text);
  const label = t(isConfirmation ? "dashboard.orders.whatsapp.sendConfirmation" : "dashboard.orders.whatsapp.contact");
  return href ? { href, label } : undefined;
}
