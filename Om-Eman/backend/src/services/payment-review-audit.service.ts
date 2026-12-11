import type { Prisma } from "@prisma/client";
import type { ITransactionClient } from "./document-number.service.js";

export type TPaymentReviewAuditAction =
  | "PAYMENT_CONFIRMED"
  | "PAYMENT_REJECTED";

export interface IPaymentReviewAuditEvent {
  actorEmployeeId: string;
  action: TPaymentReviewAuditAction;
  paymentId: string;
  reason: string | null;
  oldValues: Prisma.InputJsonValue;
  newValues: Prisma.InputJsonValue;
  ipAddress?: string | null;
  userAgent?: string | null;
}

// Writes the review trail inside the caller's transaction so the payment row,
// the cached order paymentStatus and the audit entry commit atomically.
export async function writePaymentReviewAudit(
  tx: ITransactionClient,
  event: IPaymentReviewAuditEvent,
): Promise<void> {
  await tx.auditLog.create({
    data: {
      actorEmployeeId: event.actorEmployeeId,
      action: event.action,
      module: "payments",
      entityType: "Payment",
      entityId: event.paymentId,
      result: "SUCCESS",
      reason: event.reason,
      oldValues: event.oldValues,
      newValues: event.newValues,
      ipAddress: event.ipAddress ?? null,
      userAgent: event.userAgent ?? null,
    },
  });
}
