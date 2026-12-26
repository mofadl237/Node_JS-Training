import { EOrderStatus, EShipmentStatus, Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { notifyCustomerOrder } from "./customer-order-email.js";
import { ConflictError, NotFoundError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import { changeOrderStatus } from "./order-status.service.js";
import {
  SHIPMENT_ORDER_TARGETS,
  canTransitionShipment,
} from "../utils/shipment-transitions.js";
import {
  selectShipment,
  type IShipmentActor,
  type IShipmentRecord,
} from "./shipment-action-shared.js";

export interface IChangeShipmentStatusInput {
  status: EShipmentStatus;
  reason?: string | null | undefined;
  note?: string | null | undefined;
}

export interface IShipmentStatusResult {
  shipment: IShipmentRecord;
  orderStatus: EOrderStatus;
}

async function performStatus(
  tx: ITransactionClient,
  shipmentId: string,
  input: IChangeShipmentStatusInput,
  actor: IShipmentActor,
): Promise<IShipmentStatusResult> {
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
      shippedAt: true,
    },
  });
  if (!shipment) {
    throw new NotFoundError("Shipment not found", "SHIPMENT_NOT_FOUND");
  }

  const fromStatus = shipment.status;
  const nextStatus = input.status;

  if (fromStatus === nextStatus) {
    throw new ConflictError(
      `Shipment is already ${nextStatus}`,
      "SHIPMENT_STATUS_UNCHANGED",
    );
  }

  if (
    nextStatus === EShipmentStatus.CANCELED &&
    (fromStatus === EShipmentStatus.PICKED_UP ||
      fromStatus === EShipmentStatus.IN_TRANSIT ||
      fromStatus === EShipmentStatus.OUT_FOR_DELIVERY)
  ) {
    // O-1 is still open: returning the order to PREPARING would contradict
    // the approved order map, so cancellation after pickup is blocked.
    throw new ConflictError(
      "A shipment cannot be canceled after PICKED_UP until O-1 is decided",
      "SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED",
    );
  }

  if (!canTransitionShipment(fromStatus, nextStatus)) {
    throw new ConflictError(
      `Shipment cannot transition from ${fromStatus} to ${nextStatus}`,
      "SHIPMENT_INVALID_STATUS_TRANSITION",
    );
  }

  const now = new Date();
  const reason = input.reason?.trim() || null;
  const note = input.note?.trim() || null;

  const shipmentData: Prisma.ShipmentUpdateInput = { status: nextStatus };
  if (nextStatus === EShipmentStatus.PICKED_UP) {
    shipmentData.shippedAt = shipment.shippedAt ?? now;
  }
  if (nextStatus === EShipmentStatus.DELIVERED) {
    shipmentData.deliveredAt = now;
  }

  const updated = await tx.shipment.update({
    where: { id: shipment.id },
    data: shipmentData,
    select: selectShipment,
  });

  await tx.shipmentStatusHistory.create({
    data: {
      shipmentId: shipment.id,
      fromStatus,
      toStatus: nextStatus,
      changedByEmployeeId: actor.employeeId,
      notes: note ?? reason,
    },
  });

  const orderTarget = SHIPMENT_ORDER_TARGETS[nextStatus];
  let orderStatus: EOrderStatus;
  if (orderTarget) {
    const orderResult = await changeOrderStatus(
      {
        orderId: shipment.orderId,
        nextStatus: orderTarget,
        changedByEmployeeId: actor.employeeId,
        reason,
        note,
        ipAddress: actor.ipAddress ?? null,
        userAgent: actor.userAgent ?? null,
      },
      { tx, allowSameStatusNoop: true },
    );
    orderStatus = orderResult.order.status;
  } else {
    // Intermediate shipment states leave the order untouched; report its
    // actual status instead of assuming PREPARING.
    const order = await tx.order.findUnique({
      where: { id: shipment.orderId },
      select: { status: true },
    });
    orderStatus = order?.status ?? EOrderStatus.PREPARING;
  }

  await tx.auditLog.create({
    data: {
      actorEmployeeId: actor.employeeId,
      action: `SHIPMENT_STATUS_${nextStatus}`,
      module: "shipments",
      entityType: "Shipment",
      entityId: shipment.id,
      result: "SUCCESS",
      reason,
      oldValues: { status: fromStatus },
      newValues: {
        status: nextStatus,
        orderStatus,
        ...(note ? { note } : {}),
      },
      ipAddress: actor.ipAddress ?? null,
      userAgent: actor.userAgent ?? null,
    },
  });

  return { shipment: updated, orderStatus };
}

export async function changeShipmentStatus(
  shipmentId: string,
  input: IChangeShipmentStatusInput,
  actor: IShipmentActor,
): Promise<IShipmentStatusResult> {
  const result = await prisma.$transaction((tx) =>
    performStatus(tx, shipmentId, input, actor),
  );
  notifyCustomerOrder(result.shipment.orderId, `SHIPMENT_${result.shipment.status}`);
  return result;
}
