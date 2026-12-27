import { z } from "zod";
import type { ITransactionClient } from "./document-number.service.js";

const contactSchema = z.object({ name: z.string(), email: z.email().nullable() });
export const invoiceRequestKey = (orderId: string) => `invoice-request:${orderId}`;

export async function reserveInvoiceContact(
  tx: ITransactionClient, orderId: string, customerId: string, name: string, email?: string | null,
) {
  await tx.notification.create({ data: {
    recipientType: "CUSTOMER", customerId, channel: "EMAIL", notificationType: "PAYMENT",
    title: "Invoice", body: "Awaiting invoice issuance", idempotencyKey: invoiceRequestKey(orderId),
    metadata: { name, email: email ?? null },
  } });
}

export async function readInvoiceContact(tx: ITransactionClient, orderId: string) {
  const request = await tx.notification.findUnique({
    where: { idempotencyKey: invoiceRequestKey(orderId) }, select: { metadata: true },
  });
  if (request) return contactSchema.parse(request.metadata);
  const previous = await tx.invoice.findFirst({
    where: { orderId }, orderBy: { issuedAt: "desc" }, select: { customerName: true, customerEmail: true },
  });
  return previous ? { name: previous.customerName, email: previous.customerEmail } : null;
}
