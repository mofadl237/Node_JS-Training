import { z } from "zod";
import { sendEmail, isEmailConfigured } from "../config/email.js";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { renderEmailLayout, renderEmailText } from "../modules/store/auth/email-layout.js";
import type { TAuthLocale } from "../modules/store/auth/types.js";
import { logger } from "../utils/logger/index.js";
import { customerOrderCopy, type TCustomerOrderEvent } from "./customer-order-copy.js";

export const ACCOUNT_CHECKOUT = "CUSTOMER_ACCOUNT_CHECKOUT";

export interface ICheckoutAccount {
  customerId: string;
  email: string | null;
  locale: TAuthLocale;
}

const checkoutPreferences = z.object({ locale: z.enum(["ar", "en"]) });

async function sendOrderUpdate(orderId: string, event: TCustomerOrderEvent): Promise<void> {
  const checkout = await prisma.auditLog.findFirst({
    where: { entityType: "Order", entityId: orderId, module: "orders", action: ACCOUNT_CHECKOUT, result: "SUCCESS" },
    select: { actorCustomerId: true, newValues: true },
  });
  if (!checkout?.actorCustomerId) return;

  const order = await prisma.order.findFirst({
    where: {
      id: orderId, customerId: checkout.actorCustomerId,
      customer: { status: "ACTIVE", isGuest: false, emailVerifiedAt: { not: null } },
    },
    select: {
      orderNumber: true, grandTotal: true,
      customer: { select: { email: true, firstName: true } },
      items: {
        select: { productNameArSnapshot: true, productNameEnSnapshot: true, quantity: true },
        orderBy: { id: "asc" }, take: 4,
      },
    },
  });
  if (!order?.customer.email) return;
  const { locale } = checkoutPreferences.parse(checkout.newValues);
  const ar = locale === "ar";
  const [heading, detail] = customerOrderCopy(locale, event);
  const brand = ar ? "أم إيمان" : "Om Eman";
  const firstName = order.customer.firstName?.trim();
  const number = order.orderNumber;
  const total = `${order.grandTotal.toFixed(2)} ${env.DEFAULT_CURRENCY}`;
  const items = order.items.slice(0, 3).map((item) => {
    const name = ar ? item.productNameArSnapshot : item.productNameEnSnapshot || item.productNameArSnapshot;
    return `${name} × ${item.quantity.toString()}`;
  });
  if (order.items.length > 3) items.push("…");

  const layout = {
    locale, brand, heading,
    preheader: `${number} · ${detail}`,
    greeting: ar ? `أهلًا${firstName ? ` يا ${firstName}` : ""}،` : `Hello${firstName ? ` ${firstName}` : ""},`,
    paragraphs: [detail],
    summary: {
      title: `${ar ? "طلب رقم" : "Order"} ${number}`,
      detail: items.join("  ·  "),
      total: `${ar ? "إجمالي الطلب" : "Order total"}: ${total}`,
    },
    ctaLabel: ar ? "عرض طلباتي والتواصل معنا" : "View orders & get help",
    ctaUrl: `${env.FRONTEND_URL.replace(/\/+$/, "")}/${locale}/account`,
    fallbackLabel: ar ? "لو الزر ما فتحش، استخدم الرابط ده:" : "If the button doesn’t work, use this link:",
    notes: [ar ? "سجّل الدخول بنفس الحساب اللي طلبت منه لمتابعة التفاصيل." : "Sign in with the account you used at checkout."],
    footer: ar ? "تحديث تلقائي لطلبك من عطارة أم إيمان." : "An automatic order update from Om Eman.",
  };

  await sendEmail({
    to: order.customer.email, subject: `${brand} | ${heading} · ${number}`,
    text: renderEmailText(layout), html: renderEmailLayout(layout),
  });
}

export function notifyCustomerOrder(orderId: string, event: TCustomerOrderEvent): void {
  if (!isEmailConfigured) return;
  void sendOrderUpdate(orderId, event).catch(() => {
    logger.warn("Customer order email could not be prepared", { orderId, event });
  });
}
