import { EOrderStatus, Prisma } from "@prisma/client";
import type { Order } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { notifyCustomerOrder } from "./customer-order-email.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../shared/errors.js";
import {
  allowedNextOrderStatuses,
  canTransition,
} from "../utils/order-transitions.js";
import { ACTIVE_SHIPMENT_STATUSES } from "../utils/shipment-transitions.js";
import type { ITransactionClient } from "./document-number.service.js";

export interface IChangeOrderStatusInput {
  orderId: string;
  nextStatus: EOrderStatus;
  changedByEmployeeId?: string | null;
  reason?: string | null;
  note?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface IChangeOrderStatusOptions {
  // G4 passes its shipment transaction so the order transition, shipment row
  // and audit entry commit atomically together.
  tx?: ITransactionClient;
  // markOrderDelivered is idempotent; the HTTP action is not.
  allowSameStatusNoop?: boolean;
}

export interface IOrderStatusChangeResult {
  order: Order;
  fromStatus: EOrderStatus;
  toStatus: EOrderStatus;
  changed: boolean;
  allowedNextStatuses: EOrderStatus[];
}

async function performChange(
  tx: ITransactionClient,
  input: IChangeOrderStatusInput,
  options: IChangeOrderStatusOptions,
): Promise<IOrderStatusChangeResult> {
  // Row-level lock: two concurrent actions on the same order serialize here,
  // so exactly one transition can win even at READ COMMITTED.
  const locked = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Order" WHERE "id" = ${input.orderId} FOR UPDATE
  `;
  if (locked.length === 0) {
    throw new NotFoundError("Order not found", "ORDER_NOT_FOUND");
  }

  const order = await tx.order.findUnique({ where: { id: input.orderId } });
  if (!order) {
    throw new NotFoundError("Order not found", "ORDER_NOT_FOUND");
  }

  const fromStatus = order.status;

  if (fromStatus === input.nextStatus) {
    if (options.allowSameStatusNoop) {
      return {
        order,
        fromStatus,
        toStatus: input.nextStatus,
        changed: false,
        allowedNextStatuses: allowedNextOrderStatuses(fromStatus),
      };
    }
    throw new ConflictError(
      `Order is already ${input.nextStatus}`,
      "ORDER_STATUS_UNCHANGED",
    );
  }

  if (!canTransition(fromStatus, input.nextStatus)) {
    throw new ConflictError(
      `Order cannot transition from ${fromStatus} to ${input.nextStatus}`,
      "ORDER_INVALID_STATUS_TRANSITION",
    );
  }

  const reason = input.reason?.trim() || null;
  if (input.nextStatus === EOrderStatus.CANCELED && !reason) {
    throw new BadRequestError(
      "A cancellation reason is required",
      "ORDER_CANCEL_REASON_REQUIRED",
    );
  }

  if (input.nextStatus === EOrderStatus.CANCELED) {
    const activeShipment = await tx.shipment.findFirst({
      where: {
        orderId: order.id,
        status: { in: ACTIVE_SHIPMENT_STATUSES },
      },
      select: { id: true },
    });
    if (activeShipment) {
      throw new ConflictError(
        "Order has an active shipment and cannot be canceled",
        "ORDER_HAS_ACTIVE_SHIPMENT",
      );
    }
  }

  const now = new Date();
  const data: Prisma.OrderUpdateInput = { status: input.nextStatus };

  switch (input.nextStatus) {
    case EOrderStatus.CONFIRMED:
      data.confirmedAt = now;
      break;
    case EOrderStatus.PREPARING:
      data.preparedAt = now;
      break;
    case EOrderStatus.SHIPPED:
      data.shippedAt = now;
      break;
    case EOrderStatus.DELIVERED:
      data.deliveredAt = now;
      break;
    case EOrderStatus.CANCELED:
      data.canceledAt = now;
      data.cancelReason = reason;
      break;
    case EOrderStatus.FAILED_DELIVERY:
    case EOrderStatus.RECEIVED:
      break;
  }

  const updated = await tx.order.update({
    where: { id: order.id },
    data,
  });

  await tx.orderStatusHistory.create({
    data: {
      orderId: order.id,
      fromStatus,
      toStatus: input.nextStatus,
      changedByEmployeeId: input.changedByEmployeeId ?? null,
      notes: input.note ?? null,
    },
  });

  const auditNewValues = {
    status: input.nextStatus,
    ...(reason ? { reason } : {}),
    ...(input.note ? { note: input.note } : {}),
  };

  await tx.auditLog.create({
    data: {
      actorEmployeeId: input.changedByEmployeeId ?? null,
      action: `ORDER_STATUS_${input.nextStatus}`,
      module: "orders",
      entityType: "Order",
      entityId: order.id,
      result: "SUCCESS",
      reason,
      oldValues: { status: fromStatus },
      newValues: auditNewValues,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
    },
  });

  if (input.nextStatus === EOrderStatus.DELIVERED) {
    const customer = await tx.customer.findUnique({
      where: { id: order.customerId },
      select: { firstOrderAt: true },
    });

    await tx.customer.update({
      where: { id: order.customerId },
      data: {
        completedOrdersCount: { increment: 1 },
        totalSpent: { increment: order.grandTotal },
        firstOrderAt: customer?.firstOrderAt ?? now,
        lastOrderAt: now,
      },
    });
  }

  return {
    order: updated,
    fromStatus,
    toStatus: input.nextStatus,
    changed: true,
    allowedNextStatuses: allowedNextOrderStatuses(input.nextStatus),
  };
}

// Applies one audited order status transition. The order row, its history row
// and the audit entry are written in a single transaction; delivery also
// updates the cached customer statistics in the same transaction.
export async function changeOrderStatus(
  input: IChangeOrderStatusInput,
  options: IChangeOrderStatusOptions = {},
): Promise<IOrderStatusChangeResult> {
  if (options.tx) {
    return performChange(options.tx, input, options);
  }
  const result = await prisma.$transaction((tx) => performChange(tx, input, options));
  if (result.changed) notifyCustomerOrder(result.order.id, result.toStatus);
  return result;
}
