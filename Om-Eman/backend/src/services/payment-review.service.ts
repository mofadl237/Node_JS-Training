import {
  EOrderStatus,
  EPaymentMethod,
  EPaymentStatus,
  Prisma,
} from "@prisma/client";
import { BadRequestError, ConflictError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import { refreshOrderPaymentStatus } from "./order-payment-status.service.js";
import { writePaymentReviewAudit } from "./payment-review-audit.service.js";
import {
  ensureReviewable,
  lockAndLoad,
  runPaymentReview,
} from "./payment-review-guards.js";

export interface IPaymentReviewActor {
  employeeId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface IReviewedPayment {
  id: string;
  orderId: string;
  method: EPaymentMethod;
  status: EPaymentStatus;
  amount: Prisma.Decimal;
  confirmedAt: Date | null;
  confirmedByEmployeeId: string | null;
  rejectionReason: string | null;
  updatedAt: Date;
}

export interface IPaymentReviewResult {
  payment: IReviewedPayment;
  orderPaymentStatus: EPaymentStatus;
}

const selectReviewedPayment = {
  id: true,
  orderId: true,
  method: true,
  status: true,
  amount: true,
  confirmedAt: true,
  confirmedByEmployeeId: true,
  rejectionReason: true,
  updatedAt: true,
} as const;

async function performConfirm(
  tx: ITransactionClient,
  paymentId: string,
  actor: IPaymentReviewActor,
): Promise<IPaymentReviewResult> {
  const payment = await lockAndLoad(tx, paymentId);
  ensureReviewable(payment);

  if (payment.order.status === EOrderStatus.CANCELED) {
    throw new ConflictError(
      "Payments of a canceled order cannot be confirmed",
      "ORDER_CANCELED",
    );
  }

  const now = new Date();
  const updated = await tx.payment.update({
    where: { id: payment.id },
    data: {
      status: EPaymentStatus.CONFIRMED,
      confirmedAt: now,
      confirmedByEmployeeId: actor.employeeId,
    },
    select: selectReviewedPayment,
  });

  const orderPaymentStatus = await refreshOrderPaymentStatus(
    payment.order.id,
    tx,
  );

  await writePaymentReviewAudit(tx, {
    actorEmployeeId: actor.employeeId,
    action: "PAYMENT_CONFIRMED",
    paymentId: payment.id,
    reason: null,
    oldValues: { status: payment.status },
    newValues: {
      status: EPaymentStatus.CONFIRMED,
      confirmedAt: now.toISOString(),
      orderPaymentStatus,
    },
    ipAddress: actor.ipAddress ?? null,
    userAgent: actor.userAgent ?? null,
  });

  return { payment: updated, orderPaymentStatus };
}

async function performReject(
  tx: ITransactionClient,
  paymentId: string,
  reason: string,
  actor: IPaymentReviewActor,
): Promise<IPaymentReviewResult> {
  const trimmedReason = reason?.trim();
  if (!trimmedReason) {
    throw new BadRequestError(
      "A rejection reason is required",
      "PAYMENT_REJECTION_REASON_REQUIRED",
    );
  }

  const payment = await lockAndLoad(tx, paymentId);
  ensureReviewable(payment);

  const updated = await tx.payment.update({
    where: { id: payment.id },
    data: {
      status: EPaymentStatus.REJECTED,
      rejectionReason: trimmedReason,
    },
    select: selectReviewedPayment,
  });

  const orderPaymentStatus = await refreshOrderPaymentStatus(
    payment.order.id,
    tx,
  );

  await writePaymentReviewAudit(tx, {
    actorEmployeeId: actor.employeeId,
    action: "PAYMENT_REJECTED",
    paymentId: payment.id,
    reason: trimmedReason,
    oldValues: { status: payment.status },
    newValues: {
      status: EPaymentStatus.REJECTED,
      rejectionReason: trimmedReason,
      orderPaymentStatus,
    },
    ipAddress: actor.ipAddress ?? null,
    userAgent: actor.userAgent ?? null,
  });

  return { payment: updated, orderPaymentStatus };
}

export async function confirmPayment(
  paymentId: string,
  actor: IPaymentReviewActor,
): Promise<IPaymentReviewResult> {
  return runPaymentReview((tx) => performConfirm(tx, paymentId, actor));
}

export async function rejectPayment(
  paymentId: string,
  reason: string,
  actor: IPaymentReviewActor,
): Promise<IPaymentReviewResult> {
  return runPaymentReview((tx) =>
    performReject(tx, paymentId, reason, actor),
  );
}
