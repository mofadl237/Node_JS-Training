import {
  EInvoiceStatus,
  EPaymentStatus,
  Prisma,
} from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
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
  readTaxRate,
  type IAddressSnapshotRecord,
} from "./invoice-issue-helpers.js";
import {
  INVOICEABLE_ORDER_STATUSES,
  selectInvoice,
  type IInvoiceActor,
} from "./invoice-action-shared.js";

async function performIssue(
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
  if (order.paymentStatus !== EPaymentStatus.CONFIRMED) {
    throw new ConflictError(
      "The order payment must be confirmed before invoicing",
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
  const customerName = customerNameOf(order.customer, address);
  const customerPhone = order.customer.phone ?? address?.phone ?? "";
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
  const taxRateSnapshot = await readTaxRate(tx);
  const now = new Date();

  const invoice = await tx.invoice.create({
    data: {
      invoiceNumber,
      orderId: order.id,
      status: EInvoiceStatus.ISSUED,
      issuedAt: now,
      issuedByEmployeeId: actor.employeeId,
      sellerName: env.APP_NAME,
      sellerTaxNumber: null,
      customerName,
      customerPhone,
      customerEmail: order.customer.email ?? null,
      ...(address ? { addressSnapshot: addressJson(address) } : {}),
      subtotal: order.subtotal,
      discountTotal: order.discountTotal,
      shippingTotal: order.shippingTotal,
      taxTotal: order.taxTotal,
      grandTotal: order.grandTotal,
      taxRateSnapshot,
      notes: null,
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

  return invoice;
}

export async function issueInvoice(
  orderId: string,
  actor: IInvoiceActor,
) {
  try {
    return await prisma.$transaction((tx) =>
      performIssue(tx, orderId, actor),
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ConflictError(
        "An ISSUED invoice already exists for this order",
        "INVOICE_ALREADY_ISSUED",
      );
    }
    throw error;
  }
}
