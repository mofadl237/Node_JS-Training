import { setTimeout as delay } from "node:timers/promises";
import { isEmailConfigured, sendEmail } from "../config/email.js";
import { logger } from "../utils/logger/index.js";
import { env } from "../config/env.js";
import { renderEmailLayout, renderEmailText } from "../modules/store/auth/email-layout.js";
import type { IGuestCheckoutInput, IGuestCheckoutResult } from "./checkout-contracts.js";

const NOTIFY_TO = env.ORDER_NOTIFICATION_EMAIL || "mfdl5096@gmail.com";

export interface INotifyItem {
  name: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
}

export interface IOrderNotificationInput {
  orderNumber: string;
  orderId: string;
  customerName: string;
  phone: string;
  email?: string | undefined;
  address: IGuestCheckoutInput["address"];
  recipientName: string;
  items: INotifyItem[];
  totals: IGuestCheckoutResult["totals"];
  paymentMethod: IGuestCheckoutResult["paymentMethod"];
  customerNotes?: string | undefined;
}

const formatAddress = (address: IGuestCheckoutInput["address"]): string =>
  [
    address.governorate,
    address.city,
    address.district,
    address.street,
    address.building ? `مبنى ${address.building}` : undefined,
    address.floor ? `دور ${address.floor}` : undefined,
    address.landmark ? `علامة مميزة: ${address.landmark}` : undefined,
  ]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join("، ");

export async function sendNewOrderNotification(
  input: IOrderNotificationInput,
): Promise<void> {
  if (!isEmailConfigured) {
    logger.warn("Owner notification skipped: email not configured", { orderNumber: input.orderNumber });
    return;
  }
  const itemsText = input.items
    .map(
      (item, index) =>
        `${index + 1}. ${item.name} × ${item.quantity} — ${item.unitPrice} = ${item.lineTotal}`,
    )
    .join("\n");

  const address = formatAddress(input.address);
  const subject = `طلب جديد #${input.orderNumber}`;
  const paragraphs = [
    `تم استلام طلب جديد على المتجر.`,
    `رقم الطلب: ${input.orderNumber}`,
    `اسم العميل: ${input.customerName}`,
    `رقم الهاتف: ${input.phone}`,
    `البريد الإلكتروني: ${input.email || "-"}`,
    `اسم المستلم: ${input.recipientName}`,
    `العنوان: ${address}`,
    `طريقة الدفع: ${input.paymentMethod === "COD" ? "الدفع عند الاستلام" : "تحويل أونلاين"}`,
    `ملاحظات العميل: ${input.customerNotes || "-"}`,
    `تفاصيل الطلب:\n${itemsText}`,
    `الإجمالي الفرعي: ${input.totals.subtotal} ${input.totals.currency}`,
    `الخصم: ${input.totals.discountTotal} ${input.totals.currency}`,
    `الشحن: ${input.totals.shippingTotal} ${input.totals.currency}`,
    `الإجمالي: ${input.totals.grandTotal} ${input.totals.currency}`,
  ];

  const layoutInput = {
    locale: "ar" as const,
    brand: "أم إيمان",
    preheader: `طلب جديد #${input.orderNumber} - ${input.totals.grandTotal} ${input.totals.currency}`,
    heading: `طلب جديد #${input.orderNumber}`,
    greeting: "مرحبًا،",
    paragraphs,
    ctaLabel: "فتح تفاصيل الطلب",
    ctaUrl: `${env.FRONTEND_URL.replace(/\/$/, "")}/ar/dashboard/orders/${encodeURIComponent(input.orderId)}`,
    fallbackLabel: "رابط لوحة التحكم:",
    notes: [`معرّف الطلب: ${input.orderId}`],
    footer: "هذه رسالة إشعار تلقائية من متجر أم إيمان.",
  };

  const message = {
    to: NOTIFY_TO,
    subject,
    text: renderEmailText(layoutInput),
    html: renderEmailLayout(layoutInput),
  };
  for (const wait of [0, 5000, 30000]) {
    if (wait) await delay(wait);
    if (await sendEmail(message)) {
      logger.info("Owner order notification accepted by SMTP", { orderNumber: input.orderNumber });
      return;
    }
  }
  throw new Error("Owner order notification failed after three attempts");
}
