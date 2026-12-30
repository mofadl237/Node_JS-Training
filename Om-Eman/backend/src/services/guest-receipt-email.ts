import { sendEmail } from "../config/email.js";
import { env } from "../config/env.js";
import { renderEmailLayout, renderEmailText, type IEmailLayoutInput } from "../modules/store/auth/email-layout.js";
import { logger } from "../utils/logger/index.js";
import type { IGuestCheckoutResult } from "./checkout-contracts.js";

export function notifyGuestReceipt(to: string, { orderNumber, totals, paymentMethod }: IGuestCheckoutResult) {
  const subject = `استلمنا طلبك رقم ${orderNumber} | عطارة أم إيمان`;
  const layout: IEmailLayoutInput = {
    locale: "ar", brand: "عطارة أم إيمان", preheader: subject, heading: "طلبك وصلنا", greeting: "نوّرت عيلتنا،",
    paragraphs: ["شكرًا لطلبك من عطارة أم إيمان. احتفظ برقم الطلب عشان تقدر تتابعه معانا."],
    summary: { title: `طلب رقم ${orderNumber}`, detail: paymentMethod === "COD" ? "الدفع عند الاستلام" : "تحويل أونلاين",
      total: `الإجمالي شامل الشحن: ${totals.grandTotal} ${totals.currency}` },
    ctaLabel: "زيارة المتجر", ctaUrl: `${env.FRONTEND_URL.replace(/\/+$/, "")}/ar`,
    fallbackLabel: "رابط المتجر:", notes: [], footer: "رسالة تلقائية لتأكيد استلام الطلب من عطارة أم إيمان.",
  };
  void sendEmail({ to, subject, text: renderEmailText(layout), html: renderEmailLayout(layout) })
    .catch(() => logger.warn("Guest order confirmation failed", { orderNumber }));
}
