import {
  EPaymentMethod,
  EPaymentStatus,
  Prisma,
} from "@prisma/client";
import { ConflictError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import { refreshOrderPaymentStatus } from "./order-payment-status.service.js";
import { writePaymentReviewAudit } from "./payment-review-audit.service.js";
import type { IShipmentActor } from "./shipment-action-shared.js";

export interface ICodPaymentResult {
  payment: {
    id: string;
    orderId: string;
    method: EPaymentMethod;
    status: EPaymentStatus;
    amount: Prisma.Decimal;
    confirmedAt: Date | null;
    confirmedByEmployeeId: string | null;
  };
  orderPaymentStatus: EPaymentStatus;
}

const selectCodPayment = {
  id: true,
  orderId: true,
  method: true,
  status: true,
  amount: true,
  confirmedAt: true,
  confirmedByEmployeeId: true,
} as const;

// Confirms the order's pending COD payment inside the caller's transaction.
// This is the only COD confirmation path (D13-Q-D13-5); the online-transfer
// review flow deliberately rejects COD.
export async function confirmCodPaymentInTransaction(
  tx: ITransactionClient,
  orderId: string,
  actor: IShipmentActor,
): Promise<ICodPaymentResult> {
  const payment = await tx.payment.findFirst({
    where: {
      orderId,
      method: EPaymentMethod.COD,
      status: EPaymentStatus.PENDING,
    },
    orderBy: { createdAt: "desc" },
    select: selectCodPayment,
  });

  if (!payment) {
    const anyCodPayment = await tx.payment.findFirst({
      where: { orderId, method: EPaymentMethod.COD },
      orderBy: { createdAt: "desc" },
      select: { status: true },
    });
    if (!anyCodPayment) {
      throw new ConflictError(
        "This order has no COD payment to settle",
        "ORDER_PAYMENT_NOT_COD",
      );
    }
    if (anyCodPayment.status === EPaymentStatus.CONFIRMED) {
      throw new ConflictError(
        "The COD payment is already confirmed",
        "COD_PAYMENT_ALREADY_CONFIRMED",
      );
    }
    throw new ConflictError(
      `The COD payment is ${anyCodPayment.status}; only a PENDING COD payment can be settled`,
      "COD_PAYMENT_NOT_PENDING",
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
    select: selectCodPayment,
  });

  const orderPaymentStatus = await refreshOrderPaymentStatus(orderId, tx);

  await writePaymentReviewAudit(tx, {
    actorEmployeeId: actor.employeeId,
    action: "PAYMENT_CONFIRMED",
    paymentId: payment.id,
    reason: "COD_SETTLED",
    oldValues: { status: payment.status, method: payment.method },
    newValues: {
      status: EPaymentStatus.CONFIRMED,
      method: EPaymentMethod.COD,
      confirmedAt: now.toISOString(),
      orderPaymentStatus,
    },
    ipAddress: actor.ipAddress ?? null,
    userAgent: actor.userAgent ?? null,
  });

  return { payment: updated, orderPaymentStatus };
}
