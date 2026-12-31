import { sendEmail } from "../config/email.js";
import { env } from "../config/env.js";
import { renderEmailLayout, renderEmailText, type IEmailLayoutInput } from "../modules/store/auth/email-layout.js";
import { logger } from "../utils/logger/index.js";
import type { IOrderNotificationInput } from "./order-notification-email.js";

export function notifyGuestReceipt(to: string, { orderNumber, totals, paymentMethod, items }: IOrderNotificationInput) {
  const subject = `استلمنا طلبك رقم ${orderNumber} | عطارة أم إيمان`;
  const layout: IEmailLayoutInput = {
    locale: "ar", brand: "عطارة أم إيمان", preheader: subject, heading: "طلبك وصلنا", greeting: "نوّرت عيلتنا،",
    paragraphs: ["شكرًا لطلبك من عطارة أم إيمان. احتفظ برقم الطلب عشان تقدر تتابعه معانا.",
      ...items.map(item => `${item.name} × ${item.quantity} — ${item.lineTotal} ${totals.currency}`),
      `إجمالي المنتجات: ${totals.subtotal} ${totals.currency}`,
      `خصم المنتجات: ${totals.discountTotal} ${totals.currency}`,
      `الشحن بعد الخصومات: ${totals.shippingTotal} ${totals.currency}`],
    summary: { title: `طلب رقم ${orderNumber}`, detail: paymentMethod === "COD" ? "الدفع عند الاستلام" : "تحويل أونلاين",
      total: `الإجمالي شامل الشحن: ${totals.grandTotal} ${totals.currency}` },
    ctaLabel: "زيارة المتجر", ctaUrl: `${env.FRONTEND_URL.replace(/\/+$/, "")}/ar`,
    fallbackLabel: "رابط المتجر:", notes: [], footer: "رسالة تلقائية لتأكيد استلام الطلب من عطارة أم إيمان.",
  };
  void sendEmail({ to, subject, text: renderEmailText(layout), html: renderEmailLayout(layout) })
    .catch(() => logger.warn("Guest order confirmation failed", { orderNumber }));
}
