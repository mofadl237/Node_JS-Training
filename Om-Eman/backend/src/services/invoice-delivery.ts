import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { sendEmail } from "../config/email.js";
import { renderEmailLayout, renderEmailText, type IEmailLayoutInput } from "../modules/store/auth/email-layout.js";
import { logger } from "../utils/logger/index.js";
import type { ITransactionClient } from "./document-number.service.js";
import { invoiceRequestKey } from "./invoice-contact.js";
import { invoiceFilename, invoicePaymentText, invoiceSnapshot } from "./invoicePdf/snapshot.js";
import { renderInvoicePdf } from "./invoicePdf/render.js";
import { giftUrl, includesBundle } from "./order-gift.js";

interface IInvoiceRecipient { id: string; orderId: string; invoiceNumber: string; customerEmail: string | null }
const key = (id: string) => `invoice:${id}:EMAIL`;
const staleBefore = () => new Date(Date.now() - 5 * 60 * 1000);

export async function queueInvoice(tx: ITransactionClient, customerId: string, invoice: IInvoiceRecipient) {
  const request = invoiceRequestKey(invoice.orderId);
  if (!invoice.customerEmail) {
    await tx.notification.deleteMany({ where: { idempotencyKey: request } });
    return;
  }
  const email = {
    customerId, recipientType: "CUSTOMER", notificationType: "PAYMENT", title: invoice.invoiceNumber,
    channel: "EMAIL", body: "Invoice ready", metadata: { invoiceId: invoice.id }, status: "PENDING", idempotencyKey: key(invoice.id),
  } as const;
  await tx.notification.upsert({ where: { idempotencyKey: request }, create: email, update: email });
}

async function deliver(invoiceId: string) {
  const idempotencyKey = key(invoiceId);
  const claimed = await prisma.notification.updateMany({
    where: { idempotencyKey, status: "PENDING", body: "Invoice ready" }, data: { body: "Sending invoice" },
  });
  if (!claimed.count) return;
  let sent = false;
  try {
    const invoice = await invoiceSnapshot(invoiceId);
    if (!invoice.customerEmail) return;
    const pdf = await renderInvoicePdf(invoice);
    const filename = invoiceFilename(invoice.invoiceNumber);
    const hasBundle = includesBundle(invoice.order.items);
    const subject = `عطارة أم إيمان · فاتورتك ${invoice.invoiceNumber} ورسالة ليك`;
    const layout: IEmailLayoutInput = {
      locale: "ar", brand: "عطارة أم إيمان", heading: "نوّرت عيلتنا!",
      greeting: `أهلًا يا ${invoice.customerName}،`, preheader: "فاتورتك مرفقة ومعاها كلمة ليك من أم إيمان.",
      paragraphs: ["شكرًا إنك اخترت عطارة أم إيمان. هتلاقي فاتورتك مرفقة بصيغة PDF. يهمّني أعرف رأيك، ولو فيه أي تقصير كلّمني أنا مباشرة.",
        ...(hasBundle ? ["ومع الباقة، إيمان جهّزت لك أفكار أكل لشهر كامل بالمكوّنات عشان سؤال «هناكل إيه؟» يرتاح شوية."] : [])],
      summary: { title: `طلب ${invoice.order.orderNumber} · فاتورة ${invoice.invoiceNumber}`,
        detail: invoicePaymentText(invoice), total: `الإجمالي: ${invoice.grandTotal.toString()} ${env.DEFAULT_CURRENCY}` },
      ctaLabel: hasBundle ? "افتح رسالتك وهدية الباقة" : "اقرأ رسالتك وقولّي رأيك", ctaUrl: giftUrl(invoice.order.giftCode),
      fallbackLabel: "رابط رسالتك الخاصة:", notes: ["لو المنتج فيه عيب تقدر ترجّعه. ولو عندك ملاحظة على الجودة أو الوزن، حقّك محفوظ."],
      footer: "بالهنا والشفا من عيلة أم إيمان",
    };
    sent = await sendEmail({ to: invoice.customerEmail, subject, text: renderEmailText(layout), html: renderEmailLayout(layout),
      attachments: [{ filename, content: pdf, contentType: "application/pdf" }] });
  } finally {
    await prisma.notification.update({ where: { idempotencyKey }, data: {
      status: sent ? "SENT" : "FAILED", sentAt: sent ? new Date() : null, body: sent ? "Invoice submitted" : "Invoice not sent",
    } });
  }
}

export function dispatchInvoice(id: string): void {
  void deliver(id).catch(() => logger.warn("Invoice email failed", { invoiceId: id }));
}

export async function invoiceDeliveryStatus(id: string) {
  const row = await prisma.notification.findUnique({
    where: { idempotencyKey: key(id) }, select: { channel: true, status: true, updatedAt: true },
  });
  if (!row) return [];
  return [{ channel: row.channel, status: row.status === "PENDING" && row.updatedAt < staleBefore() ? "UNKNOWN" : row.status }];
}

export async function retryInvoice(id: string) {
  await prisma.notification.updateMany({
    where: { idempotencyKey: key(id), OR: [{ status: "FAILED" }, { status: "PENDING", updatedAt: { lt: staleBefore() } }] },
    data: { status: "PENDING", body: "Invoice ready" },
  });
  dispatchInvoice(id);
  return invoiceDeliveryStatus(id);
}
