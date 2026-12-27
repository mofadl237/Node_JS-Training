import { EOrderStatus, EShipmentStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { notifyCustomerOrder } from "./customer-order-email.js";
import { issueInvoiceInTransaction } from "./invoice-issue.service.js";
import { dispatchInvoice } from "./invoice-delivery.js";
import { ConflictError, NotFoundError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import { allocateDocumentNumber } from "./document-number.service.js";
import { ACTIVE_SHIPMENT_STATUSES } from "../utils/shipment-transitions.js";
import {
  selectShipment,
  toDecimal,
  type ICreateShipmentActionInput,
  type IShipmentActor,
  type IShipmentRecord,
} from "./shipment-action-shared.js";

export interface ICreateShipmentResult {
  shipment: IShipmentRecord;
  orderStatus: EOrderStatus;
}

async function performCreate(
  tx: ITransactionClient,
  input: ICreateShipmentActionInput,
  actor: IShipmentActor,
): Promise<ICreateShipmentResult> {
  // Lock the order row: concurrent creates serialize here, which is the
  // no-schema way to enforce "one active shipment per order".
  const locked = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Order" WHERE "id" = ${input.orderId} FOR UPDATE
  `;
  if (locked.length === 0) {
    throw new NotFoundError("Order not found", "ORDER_NOT_FOUND");
  }

  const order = await tx.order.findUnique({
    where: { id: input.orderId },
    select: {
      id: true, status: true, grandTotal: true,
      payments: { where: { status: { in: ["CONFIRMED", "PENDING"] } }, select: { method: true, status: true } },
    },
  });
  if (!order) {
    throw new NotFoundError("Order not found", "ORDER_NOT_FOUND");
  }
  if (order.status !== EOrderStatus.PREPARING) {
    throw new ConflictError(
      `Order is ${order.status}; a shipment can only be created while it is PREPARING`,
      "ORDER_NOT_PREPARING",
    );
  }

  const activeCount = await tx.shipment.count({
    where: {
      orderId: order.id,
      status: { in: ACTIVE_SHIPMENT_STATUSES },
    },
  });
  if (activeCount > 0) {
    throw new ConflictError(
      "This order already has an active shipment",
      "SHIPMENT_ACTIVE_EXISTS",
    );
  }

  const carrier = await tx.shippingCarrier.findUnique({
    where: { id: input.carrierId, isActive: true },
    select: { id: true },
  });
  if (!carrier) {
    throw new NotFoundError(
      "Shipping carrier not found",
      "SHIPPING_CARRIER_NOT_FOUND",
    );
  }

  const collectOnDelivery = order.payments.some((payment) => payment.method === "COD" && payment.status === "PENDING")
    && !order.payments.some((payment) => payment.status === "CONFIRMED");
  const shipmentNumber = await allocateDocumentNumber(tx, {
    documentType: "SHIPMENT",
    prefix: "SHP",
  });

  const shipment = await tx.shipment.create({
    data: {
      shipmentNumber,
      orderId: order.id,
      carrierId: carrier.id,
      trackingNumber: input.trackingNumber ?? null,
      expectedCost: toDecimal(input.expectedCost),
      codAmount: collectOnDelivery ? order.grandTotal : null,
      etaMinDays: input.etaMinDays ?? null,
      etaMaxDays: input.etaMaxDays ?? null,
      notes: input.notes ?? null,
    },
    select: selectShipment,
  });

  await tx.shipmentStatusHistory.create({
    data: {
      shipmentId: shipment.id,
      fromStatus: null,
      toStatus: EShipmentStatus.PENDING,
      changedByEmployeeId: actor.employeeId,
      notes: "Shipment created",
    },
  });

  await tx.auditLog.create({
    data: {
      actorEmployeeId: actor.employeeId,
      action: "SHIPMENT_CREATED",
      module: "shipments",
      entityType: "Shipment",
      entityId: shipment.id,
      result: "SUCCESS",
      oldValues: {},
      newValues: {
        orderId: order.id,
        carrierId: carrier.id,
        shipmentNumber,
        status: EShipmentStatus.PENDING,
      },
      ipAddress: actor.ipAddress ?? null,
      userAgent: actor.userAgent ?? null,
    },
  });

  return { shipment, orderStatus: order.status };
}

export async function createShipment(
  input: ICreateShipmentActionInput,
  actor: IShipmentActor,
): Promise<ICreateShipmentResult> {
  const { result, invoice } = await prisma.$transaction(async (tx) => {
    const result = await performCreate(tx, input, actor);
    const invoice = input.issueInvoice
      ? await issueInvoiceInTransaction(tx, input.orderId, actor)
      : null;
    return { result, invoice };
  });
  if (invoice) dispatchInvoice(invoice.id);
  notifyCustomerOrder(result.shipment.orderId, "SHIPMENT_PENDING");
  return result;
}
