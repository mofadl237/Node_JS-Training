import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";
import { bundleFields } from "../order-gift.js";

const select = {
  invoiceNumber: true, issuedAt: true, sellerName: true, customerName: true, customerPhone: true,
  customerEmail: true, approverName: true, approverRole: true,
  subtotal: true, discountTotal: true, shippingTotal: true, grandTotal: true,
  order: { select: { orderNumber: true, paymentStatus: true, giftCode: true,
    items: { select: bundleFields },
    payments: { select: { method: true }, orderBy: { createdAt: "desc" }, take: 1 } } },
  lines: {
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { descriptionAr: true, quantity: true, unitPrice: true, lineTotal: true },
  },
} satisfies Prisma.InvoiceSelect;

export type IInvoiceSnapshot = Prisma.InvoiceGetPayload<{ select: typeof select }>;

export async function invoiceSnapshot(id: string): Promise<IInvoiceSnapshot> {
  const invoice = await prisma.invoice.findFirst({
    where: { id, status: "ISSUED", order: { status: { not: "CANCELED" } } }, select,
  });
  if (!invoice) throw new NotFoundError("Issued invoice not found", "INVOICE_NOT_FOUND");
  return invoice;
}

export const invoiceFilename = (number: string) => `Om-Eman-${number.replace(/[^A-Za-z0-9_-]/g, "-")}.pdf`;

export const invoicePaymentText = (invoice: IInvoiceSnapshot) => {
  if (invoice.order.paymentStatus === "CONFIRMED") return "تم السداد";
  return invoice.order.payments[0]?.method === "COD"
    ? "الدفع عند الاستلام · الفاتورة ليست إيصال سداد" : "الدفع لم يتأكد بعد · الفاتورة ليست إيصال سداد";
};
