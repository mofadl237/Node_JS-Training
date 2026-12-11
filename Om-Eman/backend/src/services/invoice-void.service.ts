import { EInvoiceStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import {
  selectInvoice,
  type IInvoiceActor,
  type IInvoiceVoidInput,
} from "./invoice-action-shared.js";

async function performVoid(
  tx: ITransactionClient,
  invoiceId: string,
  input: IInvoiceVoidInput,
  actor: IInvoiceActor,
) {
  const locked = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Invoice" WHERE "id" = ${invoiceId} FOR UPDATE
  `;
  if (locked.length === 0) {
    throw new NotFoundError("Invoice not found", "INVOICE_NOT_FOUND");
  }

  const invoice = await tx.invoice.findUnique({
    where: { id: invoiceId },
    select: { id: true, status: true },
  });
  if (!invoice) {
    throw new NotFoundError("Invoice not found", "INVOICE_NOT_FOUND");
  }
  if (invoice.status === EInvoiceStatus.VOID) {
    throw new ConflictError(
      "Invoice is already void",
      "INVOICE_ALREADY_VOID",
    );
  }

  const reason = input.reason.trim();
  if (!reason) {
    throw new BadRequestError(
      "A void reason is required",
      "INVOICE_VOID_REASON_REQUIRED",
    );
  }

  const voidedAt = new Date();
  const updated = await tx.invoice.update({
    where: { id: invoice.id },
    data: {
      status: EInvoiceStatus.VOID,
      voidedAt,
      voidReason: reason,
    },
    select: selectInvoice,
  });

  await tx.auditLog.create({
    data: {
      actorEmployeeId: actor.employeeId,
      action: "INVOICE_VOIDED",
      module: "invoices",
      entityType: "Invoice",
      entityId: invoice.id,
      result: "SUCCESS",
      reason,
      oldValues: { status: invoice.status },
      newValues: {
        status: EInvoiceStatus.VOID,
        voidedAt: voidedAt.toISOString(),
        voidReason: reason,
      },
      ipAddress: actor.ipAddress ?? null,
      userAgent: actor.userAgent ?? null,
    },
  });

  return updated;
}

export async function voidInvoice(
  invoiceId: string,
  input: IInvoiceVoidInput,
  actor: IInvoiceActor,
) {
  return prisma.$transaction((tx) =>
    performVoid(tx, invoiceId, input, actor),
  );
}
