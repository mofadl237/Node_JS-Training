import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EOrderStatus, EShipmentStatus, Prisma } from "@prisma/client";
import { isDatabaseUp, prisma } from "../helpers/db.js";
import { changeOrderStatus } from "../../src/services/order-status.service.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`;
const customerPhone = `zz-d13-g2-${runId}`;

let customerId = "";
let carrierId = "";
const orderIds: string[] = [];
const shipmentIds: string[] = [];

async function createOrder(
  status: EOrderStatus,
  suffix: string,
  grandTotal = "250.0000",
) {
  const order = await prisma.order.create({
    data: {
      orderNumber: `ZZ-G2-${suffix}-${runId}`,
      trackingToken: `zz-g2-token-${suffix}-${runId}`,
      customerId,
      status,
      grandTotal: new Prisma.Decimal(grandTotal),
      ...(status === EOrderStatus.SHIPPED ? { shippedAt: new Date() } : {}),
    },
  });
  orderIds.push(order.id);
  return order;
}

describe.skipIf(!isDbUp)("order status action (integration)", () => {
  beforeAll(async () => {
    const customer = await prisma.customer.create({
      data: {
        phone: customerPhone,
        firstName: "ZZ G2 Customer",
      },
    });
    customerId = customer.id;

    const carrier = await prisma.shippingCarrier.create({
      data: {
        name: `ZZ G2 Carrier ${runId}`,
        code: `ZZ-G2-${runId}`,
      },
    });
    carrierId = carrier.id;
  });

  afterAll(async () => {
    await prisma.$transaction(
      async (tx) => {
        // OrderStatusHistory and AuditLog have append-only triggers; the
        // established test cleanup pattern disables user triggers for the
        // session so the scoped fixtures can be removed.
        await tx.$executeRawUnsafe("SET session_replication_role = replica");
        if (shipmentIds.length > 0) {
          await tx.shipmentStatusHistory.deleteMany({
            where: { shipmentId: { in: shipmentIds } },
          });
          await tx.shipment.deleteMany({
            where: { id: { in: shipmentIds } },
          });
        }
        if (orderIds.length > 0) {
          await tx.orderStatusHistory.deleteMany({
            where: { orderId: { in: orderIds } },
          });
          await tx.auditLog.deleteMany({
            where: { entityId: { in: orderIds } },
          });
          await tx.order.deleteMany({ where: { id: { in: orderIds } } });
        }
        if (customerId) {
          await tx.customer.deleteMany({ where: { id: customerId } });
        }
        if (carrierId) {
          await tx.shippingCarrier.deleteMany({ where: { id: carrierId } });
        }
        await tx.$executeRawUnsafe("SET session_replication_role = DEFAULT");
      },
      { timeout: 30_000, maxWait: 30_000 },
    );
  });

  it("applies a legal transition and records history plus audit", async () => {
    const order = await createOrder(EOrderStatus.RECEIVED, "a");

    const result = await changeOrderStatus({
      orderId: order.id,
      nextStatus: EOrderStatus.CONFIRMED,
    });

    expect(result.changed).toBe(true);
    expect(result.order.status).toBe(EOrderStatus.CONFIRMED);
    expect(result.order.confirmedAt).toBeInstanceOf(Date);

    const history = await prisma.orderStatusHistory.findMany({
      where: { orderId: order.id },
    });
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({
      fromStatus: EOrderStatus.RECEIVED,
      toStatus: EOrderStatus.CONFIRMED,
    });

    const audits = await prisma.auditLog.findMany({
      where: { entityId: order.id, module: "orders" },
    });
    expect(audits).toHaveLength(1);
    expect(audits[0]).toMatchObject({
      action: "ORDER_STATUS_CONFIRMED",
      entityType: "Order",
      result: "SUCCESS",
      oldValues: { status: EOrderStatus.RECEIVED },
      newValues: { status: EOrderStatus.CONFIRMED },
    });
  });

  it("supports cancellation with a reason, blocks a missing reason and final states", async () => {
    const order = await createOrder(EOrderStatus.RECEIVED, "b");
    await changeOrderStatus({
      orderId: order.id,
      nextStatus: EOrderStatus.CONFIRMED,
    });

    await expect(
      changeOrderStatus({
        orderId: order.id,
        nextStatus: EOrderStatus.DELIVERED,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_INVALID_STATUS_TRANSITION",
    });

    await expect(
      changeOrderStatus({
        orderId: order.id,
        nextStatus: EOrderStatus.CANCELED,
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "ORDER_CANCEL_REASON_REQUIRED",
    });

    const canceled = await changeOrderStatus({
      orderId: order.id,
      nextStatus: EOrderStatus.CANCELED,
      reason: "customer requested cancellation",
    });
    expect(canceled.order.status).toBe(EOrderStatus.CANCELED);
    expect(canceled.order.canceledAt).toBeInstanceOf(Date);
    expect(canceled.order.cancelReason).toBe("customer requested cancellation");

    await expect(
      changeOrderStatus({
        orderId: order.id,
        nextStatus: EOrderStatus.CONFIRMED,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_INVALID_STATUS_TRANSITION",
    });

    const history = await prisma.orderStatusHistory.findMany({
      where: { orderId: order.id },
    });
    expect(history).toHaveLength(2);
    expect(history).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          fromStatus: EOrderStatus.RECEIVED,
          toStatus: EOrderStatus.CONFIRMED,
        }),
        expect.objectContaining({
          fromStatus: EOrderStatus.CONFIRMED,
          toStatus: EOrderStatus.CANCELED,
        }),
      ]),
    );

    const audits = await prisma.auditLog.findMany({
      where: { entityId: order.id, module: "orders" },
    });
    expect(audits).toHaveLength(2);
    expect(audits).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ action: "ORDER_STATUS_CONFIRMED" }),
        expect.objectContaining({
          action: "ORDER_STATUS_CANCELED",
          reason: "customer requested cancellation",
        }),
      ]),
    );
  });

  it("rejects cancellation while an active shipment exists", async () => {
    const order = await createOrder(EOrderStatus.CONFIRMED, "f");
    const shipment = await prisma.shipment.create({
      data: {
        shipmentNumber: `ZZ-G2-SHP-f-${runId}`,
        orderId: order.id,
        carrierId,
        status: EShipmentStatus.PENDING,
      },
    });
    shipmentIds.push(shipment.id);

    await expect(
      changeOrderStatus({
        orderId: order.id,
        nextStatus: EOrderStatus.CANCELED,
        reason: "customer requested cancellation",
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_HAS_ACTIVE_SHIPMENT",
    });

    expect(
      await prisma.orderStatusHistory.count({ where: { orderId: order.id } }),
    ).toBe(0);

    await prisma.shipment.update({
      where: { id: shipment.id },
      data: { status: EShipmentStatus.CANCELED },
    });

    const canceled = await changeOrderStatus({
      orderId: order.id,
      nextStatus: EOrderStatus.CANCELED,
      reason: "customer requested cancellation",
    });
    expect(canceled.order.status).toBe(EOrderStatus.CANCELED);
  });

  it("rolls back the order update when the history write fails", async () => {
    const order = await createOrder(EOrderStatus.RECEIVED, "c");

    await expect(
      changeOrderStatus({
        orderId: order.id,
        nextStatus: EOrderStatus.CONFIRMED,
        changedByEmployeeId: "zz-d13-g2-missing-employee",
      }),
    ).rejects.toBeTruthy();

    const reloaded = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true },
    });
    expect(reloaded.status).toBe(EOrderStatus.RECEIVED);
    expect(
      await prisma.orderStatusHistory.count({ where: { orderId: order.id } }),
    ).toBe(0);
    expect(
      await prisma.auditLog.count({ where: { entityId: order.id } }),
    ).toBe(0);
  });

  it("serializes concurrent transitions so exactly one wins", async () => {
    const order = await createOrder(EOrderStatus.RECEIVED, "d");

    const results = await Promise.allSettled([
      changeOrderStatus({
        orderId: order.id,
        nextStatus: EOrderStatus.CONFIRMED,
      }),
      changeOrderStatus({
        orderId: order.id,
        nextStatus: EOrderStatus.CONFIRMED,
      }),
    ]);

    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.find((result) => result.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected?.status).toBe("rejected");
    if (rejected?.status === "rejected") {
      expect([
        "ORDER_STATUS_UNCHANGED",
        "ORDER_INVALID_STATUS_TRANSITION",
      ]).toContain(rejected.reason.code);
    }

    const reloaded = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true },
    });
    expect(reloaded.status).toBe(EOrderStatus.CONFIRMED);
    expect(
      await prisma.orderStatusHistory.count({ where: { orderId: order.id } }),
    ).toBe(1);
    expect(
      await prisma.auditLog.count({ where: { entityId: order.id } }),
    ).toBe(1);
  });

  it("updates cached customer statistics when an order is delivered", async () => {
    const order = await createOrder(EOrderStatus.SHIPPED, "e", "300.0000");
    const before = await prisma.customer.findUniqueOrThrow({
      where: { id: customerId },
      select: { completedOrdersCount: true, totalSpent: true },
    });

    const result = await changeOrderStatus({
      orderId: order.id,
      nextStatus: EOrderStatus.DELIVERED,
    });
    expect(result.order.status).toBe(EOrderStatus.DELIVERED);
    expect(result.order.deliveredAt).toBeInstanceOf(Date);

    const after = await prisma.customer.findUniqueOrThrow({
      where: { id: customerId },
      select: { completedOrdersCount: true, totalSpent: true },
    });
    expect(after.completedOrdersCount).toBe(before.completedOrdersCount + 1);
    expect(after.totalSpent.minus(before.totalSpent).toString()).toBe("300");

    expect(
      await prisma.orderStatusHistory.count({ where: { orderId: order.id } }),
    ).toBe(1);
    expect(
      await prisma.auditLog.count({
        where: { entityId: order.id, action: "ORDER_STATUS_DELIVERED" },
      }),
    ).toBe(1);
  });
});
