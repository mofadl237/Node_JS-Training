import { EShipmentStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import { confirmCodPaymentInTransaction } from "./cod-payment.service.js";
import {
  selectShipment,
  type IShipmentActor,
} from "./shipment-action-shared.js";

export interface ICodSettlementInput {
  reference: string;
}

async function performSettlement(
  tx: ITransactionClient,
  shipmentId: string,
  input: ICodSettlementInput,
  actor: IShipmentActor,
) {
  const locked = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Shipment" WHERE "id" = ${shipmentId} FOR UPDATE
  `;
  if (locked.length === 0) {
    throw new NotFoundError("Shipment not found", "SHIPMENT_NOT_FOUND");
  }

  const shipment = await tx.shipment.findUnique({
    where: { id: shipmentId },
    select: {
      id: true,
      orderId: true,
      status: true,
      codAmount: true,
      codCollected: true,
      codSettledAt: true,
    },
  });
  if (!shipment) {
    throw new NotFoundError("Shipment not found", "SHIPMENT_NOT_FOUND");
  }

  if (shipment.status !== EShipmentStatus.DELIVERED) {
    throw new ConflictError(
      `Shipment is ${shipment.status}; only a DELIVERED shipment can settle COD`,
      "SHIPMENT_NOT_DELIVERED",
    );
  }
  if (shipment.codSettledAt) {
    throw new ConflictError(
      "COD was already settled for this shipment",
      "COD_ALREADY_SETTLED",
    );
  }
  if (shipment.codAmount === null) {
    throw new ConflictError(
      "This shipment has no COD amount to settle",
      "SHIPMENT_COD_AMOUNT_MISSING",
    );
  }

  // O-4 is not decided: the contract accepts only a reference, so the
  // collected amount is exactly the shipment's COD amount (no variance).
  const codCollected = shipment.codAmount;
  const reference = input.reference.trim();
  if (!reference) {
    throw new BadRequestError(
      "A COD settlement reference is required",
      "COD_REFERENCE_REQUIRED",
    );
  }
  const settledAt = new Date();

  const { payment, orderPaymentStatus } =
    await confirmCodPaymentInTransaction(tx, shipment.orderId, actor);

  if (!payment.amount.equals(codCollected)) {
    throw new ConflictError("Shipment and payment totals differ", "COD_AMOUNT_MISMATCH");
  }
  const updated = await tx.shipment.update({
    where: { id: shipment.id },
    data: {
      codCollected,
      codSettledAt: settledAt,
      codSettlementReference: reference,
    },
    select: selectShipment,
  });

  await tx.auditLog.create({
    data: {
      actorEmployeeId: actor.employeeId,
      action: "SHIPMENT_COD_SETTLED",
      module: "shipments",
      entityType: "Shipment",
      entityId: shipment.id,
      result: "SUCCESS",
      oldValues: {
        status: shipment.status,
        codCollected: null,
        codSettledAt: null,
      },
      newValues: {
        status: shipment.status,
        codCollected: codCollected.toString(),
        codSettledAt: settledAt.toISOString(),
        codSettlementReference: reference,
        paymentId: payment.id,
        orderPaymentStatus,
      },
      ipAddress: actor.ipAddress ?? null,
      userAgent: actor.userAgent ?? null,
    },
  });

  return { shipment: updated, payment, orderPaymentStatus };
}

export async function settleCod(
  shipmentId: string,
  input: ICodSettlementInput,
  actor: IShipmentActor,
) {
  return prisma.$transaction((tx) =>
    performSettlement(tx, shipmentId, input, actor),
  );
}
