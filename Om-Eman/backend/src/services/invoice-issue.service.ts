import {
  EInvoiceStatus,
  EPaymentStatus,
  Prisma,
} from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { dispatchInvoice, queueInvoice } from "./invoice-delivery.js";
import { readInvoiceContact } from "./invoice-contact.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import { allocateDocumentNumber } from "./document-number.service.js";
import {
  addressJson,
  buildInvoiceLines,
  customerNameOf,
  type IAddressSnapshotRecord,
} from "./invoice-issue-helpers.js";
import {
  INVOICEABLE_ORDER_STATUSES,
  selectInvoice,
  type IInvoiceActor,
} from "./invoice-action-shared.js";

export async function issueInvoiceInTransaction(
  tx: ITransactionClient,
  orderId: string,
  actor: IInvoiceActor,
) {
  const locked = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Order" WHERE "id" = ${orderId} FOR UPDATE
  `;
  if (locked.length === 0) {
    throw new NotFoundError("Order not found", "ORDER_NOT_FOUND");
  }

  const order = await tx.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      customerId: true,
      status: true,
      paymentStatus: true,
      subtotal: true,
      discountTotal: true,
      shippingTotal: true,
      taxTotal: true,
      grandTotal: true,
      customer: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
          email: true,
        },
      },
      addressSnapshot: true,
      items: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          productPackageId: true,
          productNameArSnapshot: true,
          productNameEnSnapshot: true,
          packageNameArSnapshot: true,
          packageNameEnSnapshot: true,
          skuSnapshot: true,
          quantity: true,
          unitPrice: true,
          discountAmount: true,
          taxRateSnapshot: true,
          taxAmount: true,
          lineTotal: true,
        },
      },
      invoices: {
        where: { status: EInvoiceStatus.ISSUED },
        select: { id: true },
        take: 1,
      },
    },
  });
  if (!order) {
    throw new NotFoundError("Order not found", "ORDER_NOT_FOUND");
  }

  if (!INVOICEABLE_ORDER_STATUSES.includes(order.status)) {
    throw new ConflictError(
      `Order is ${order.status}; an invoice can only be issued for CONFIRMED, PREPARING, SHIPPED or DELIVERED`,
      "ORDER_NOT_INVOICEABLE",
    );
  }
  const paid = order.paymentStatus === EPaymentStatus.CONFIRMED;
  const cod = !paid && await tx.payment.findFirst({
    where: { orderId, method: "COD", status: "PENDING", amount: order.grandTotal }, select: { id: true },
  });
  const beforeShipment = order.status === "PREPARING" && order.paymentStatus !== EPaymentStatus.CANCELED;
  const shippedCod = cod && await tx.shipment.findFirst({
    where: { orderId, codAmount: order.grandTotal, codSettledAt: null, status: { notIn: ["FAILED", "CANCELED"] } },
    select: { id: true },
  });
  if (!paid && !beforeShipment && !shippedCod) {
    throw new ConflictError(
      "Confirm payment or start preparing the order before invoicing",
      "INVOICE_PAYMENT_NOT_CONFIRMED",
    );
  }
  if (order.invoices.length > 0) {
    throw new ConflictError(
      "An ISSUED invoice already exists for this order",
      "INVOICE_ALREADY_ISSUED",
    );
  }

  const address = order.addressSnapshot as IAddressSnapshotRecord | null;
  const contact = await readInvoiceContact(tx, orderId);
  const customerName = contact?.name || address?.recipientName || customerNameOf(order.customer, address);
  const customerPhone = address?.phone ?? order.customer.phone ?? "";
  if (!customerPhone) {
    throw new BadRequestError(
      "The order has no customer phone to print on the invoice",
      "INVOICE_CUSTOMER_PHONE_MISSING",
    );
  }

  const invoiceNumber = await allocateDocumentNumber(tx, {
    documentType: "INVOICE",
    prefix: "INV",
  });
  const now = new Date();

  const invoice = await tx.invoice.create({
    data: {
      invoiceNumber,
      orderId: order.id,
      status: EInvoiceStatus.ISSUED,
      issuedAt: now,
      issuedByEmployeeId: actor.employeeId,
      sellerName: env.APP_NAME,
      customerName,
      customerPhone,
      customerEmail: contact ? contact.email : order.customer.email,
      ...(address ? { addressSnapshot: addressJson(address) } : {}),
      subtotal: order.subtotal,
      discountTotal: order.discountTotal,
      shippingTotal: order.shippingTotal,
      taxTotal: order.taxTotal,
      grandTotal: order.grandTotal,
      notes: paid ? null : cod ? "الدفع عند الاستلام · الفاتورة ليست إيصال سداد" : "لم يتأكد الدفع بعد · الفاتورة ليست إيصال سداد",
    },
    select: selectInvoice,
  });

  const lines = buildInvoiceLines(invoice.id, order.items);
  if (lines.length > 0) {
    await tx.invoiceLine.createMany({ data: lines });
  }

  await tx.auditLog.create({
    data: {
      actorEmployeeId: actor.employeeId,
      action: "INVOICE_ISSUED",
      module: "invoices",
      entityType: "Invoice",
      entityId: invoice.id,
      result: "SUCCESS",
      oldValues: {},
      newValues: {
        invoiceNumber,
        orderId: order.id,
        status: EInvoiceStatus.ISSUED,
        grandTotal: order.grandTotal.toString(),
        lineCount: lines.length,
      },
      ipAddress: actor.ipAddress ?? null,
      userAgent: actor.userAgent ?? null,
    },
  });

  await queueInvoice(tx, order.customerId, invoice);
  return invoice;
}

export async function issueInvoice(
  orderId: string,
  actor: IInvoiceActor,
) {
  try {
    const invoice = await prisma.$transaction((tx) => issueInvoiceInTransaction(tx, orderId, actor));
    dispatchInvoice(invoice.id);
    return invoice;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ConflictError("An ISSUED invoice already exists for this order", "INVOICE_ALREADY_ISSUED");
    }
    throw error;
  }
}
