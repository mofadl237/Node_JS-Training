import {
  EPaymentMethod,
  EPaymentStatus,
  Prisma,
} from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { ConflictError, NotFoundError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";

const SERIALIZABLE_ATTEMPTS = 2;

export function isSerializationFailure(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
  if (error.code === "P2034") return true;
  // The driver adapter surfaces PostgreSQL 40001 from a raw SELECT ... FOR
  // UPDATE as P2010 with the original code nested in meta.
  if (error.code === "P2010") {
    const meta = error.meta as
      | { driverAdapterError?: { cause?: { originalCode?: string } } }
      | undefined;
    if (meta?.driverAdapterError?.cause?.originalCode === "40001") return true;
    return /could not serialize access/i.test(error.message);
  }
  return false;
}

export async function lockAndLoad(tx: ITransactionClient, paymentId: string) {
  // Row-level lock: concurrent confirm/reject requests on the same payment
  // serialize here, so exactly one review can win.
  const locked = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Payment" WHERE "id" = ${paymentId} FOR UPDATE
  `;
  if (locked.length === 0) {
    throw new NotFoundError("Payment not found", "PAYMENT_NOT_FOUND");
  }

  const payment = await tx.payment.findUnique({
    where: { id: paymentId },
    select: {
      id: true,
      orderId: true,
      method: true,
      status: true,
      amount: true,
      confirmedAt: true,
      confirmedByEmployeeId: true,
      rejectionReason: true,
      updatedAt: true,
      order: { select: { id: true, status: true } },
    },
  });
  if (!payment) {
    throw new NotFoundError("Payment not found", "PAYMENT_NOT_FOUND");
  }

  return payment;
}

export function ensureReviewable(payment: {
  method: EPaymentMethod;
  status: EPaymentStatus;
}): void {
  if (payment.method !== EPaymentMethod.ONLINE_TRANSFER) {
    throw new ConflictError(
      "Only online transfer payments are reviewed here; COD is settled with its shipment (G4)",
      "PAYMENT_INVALID_METHOD",
    );
  }

  if (payment.status !== EPaymentStatus.PROOF_UPLOADED) {
    if (payment.status === EPaymentStatus.CONFIRMED) {
      throw new ConflictError(
        "Payment is already confirmed",
        "PAYMENT_ALREADY_CONFIRMED",
      );
    }
    throw new ConflictError(
      `Payment is ${payment.status}; only a payment with an uploaded proof can be reviewed`,
      "PAYMENT_NOT_REVIEWABLE",
    );
  }
}

export async function runPaymentReview<T>(
  operation: (tx: ITransactionClient) => Promise<T>,
): Promise<T> {
  for (let attempt = 0; attempt < SERIALIZABLE_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (isSerializationFailure(error)) {
        if (attempt < SERIALIZABLE_ATTEMPTS - 1) continue;
        throw new ConflictError(
          "This payment was reviewed by another request",
          "PAYMENT_REVIEW_CONFLICT",
        );
      }
      throw error;
    }
  }

  throw new ConflictError(
    "This payment was reviewed by another request",
    "PAYMENT_REVIEW_CONFLICT",
  );
}
