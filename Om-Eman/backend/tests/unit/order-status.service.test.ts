import { EOrderStatus, Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ORDER_ID = "order-1";
const CUSTOMER_ID = "customer-1";

const mockPrisma = vi.hoisted(() => ({
  $transaction: vi.fn(),
}));

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));

const { changeOrderStatus } = await import(
  "../../src/services/order-status.service.js"
);
const { markOrderDelivered } = await import(
  "../../src/services/order-payment-status.service.js"
);

function baseOrder(status: EOrderStatus = EOrderStatus.RECEIVED) {
  return {
    id: ORDER_ID,
    orderNumber: "ORD-1",
    trackingToken: "tracking-token",
    customerId: CUSTOMER_ID,
    status,
    paymentStatus: "PENDING",
    placedAt: new Date("2026-01-01T00:00:00.000Z"),
    confirmedAt: null,
    preparedAt: null,
    shippedAt: null,
    deliveredAt: null,
    canceledAt: null,
    cancelReason: null,
    subtotal: new Prisma.Decimal(0),
    discountTotal: new Prisma.Decimal(0),
    shippingTotal: new Prisma.Decimal(0),
    taxTotal: new Prisma.Decimal(0),
    grandTotal: new Prisma.Decimal("150.0000"),
    customerNotes: null,
    internalNotes: null,
    fbp: null,
    fbc: null,
    clientIp: null,
    clientUserAgent: null,
    eventSourceUrl: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };
}

function makeTx() {
  return {
    $queryRaw: vi.fn().mockResolvedValue([{ id: ORDER_ID }]),
    order: {
      findUnique: vi.fn().mockResolvedValue(baseOrder()),
      update: vi.fn().mockImplementation(
        async (args: { data: Record<string, unknown> }) => ({
          ...baseOrder(),
          ...args.data,
        }),
      ),
    },
    orderStatusHistory: {
      create: vi.fn().mockResolvedValue({ id: "history-1" }),
    },
    auditLog: {
      create: vi.fn().mockResolvedValue({ id: "audit-1" }),
    },
    customer: {
      findUnique: vi.fn().mockResolvedValue({ firstOrderAt: null }),
      update: vi.fn().mockResolvedValue({ id: CUSTOMER_ID }),
    },
    shipment: {
      findFirst: vi.fn().mockResolvedValue(null),
    },
  };
}

let tx: ReturnType<typeof makeTx>;

beforeEach(() => {
  vi.clearAllMocks();
  tx = makeTx();
  mockPrisma.$transaction.mockImplementation(
    async (callback: (client: typeof tx) => unknown) => callback(tx),
  );
});

describe("changeOrderStatus", () => {
  it("applies a legal transition with history and audit in one transaction", async () => {
    const result = await changeOrderStatus({
      orderId: ORDER_ID,
      nextStatus: EOrderStatus.CONFIRMED,
      changedByEmployeeId: "employee-1",
    });

    expect(result.changed).toBe(true);
    expect(result.fromStatus).toBe(EOrderStatus.RECEIVED);
    expect(result.toStatus).toBe(EOrderStatus.CONFIRMED);
    expect(tx.$queryRaw).toHaveBeenCalled();
    expect(tx.order.update).toHaveBeenCalledWith({
      where: { id: ORDER_ID },
      data: expect.objectContaining({
        status: EOrderStatus.CONFIRMED,
        confirmedAt: expect.any(Date),
      }),
    });
    expect(tx.orderStatusHistory.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        orderId: ORDER_ID,
        fromStatus: EOrderStatus.RECEIVED,
        toStatus: EOrderStatus.CONFIRMED,
        changedByEmployeeId: "employee-1",
      }),
    });
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorEmployeeId: "employee-1",
        action: "ORDER_STATUS_CONFIRMED",
        module: "orders",
        entityType: "Order",
        entityId: ORDER_ID,
        result: "SUCCESS",
        oldValues: { status: EOrderStatus.RECEIVED },
        newValues: { status: EOrderStatus.CONFIRMED },
      }),
    });
    expect(tx.customer.update).not.toHaveBeenCalled();
  });

  it("rejects an illegal transition before writing anything", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.PREPARING));

    await expect(
      changeOrderStatus({
        orderId: ORDER_ID,
        nextStatus: EOrderStatus.DELIVERED,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_INVALID_STATUS_TRANSITION",
    });

    expect(tx.order.update).not.toHaveBeenCalled();
    expect(tx.orderStatusHistory.create).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("requires a cancellation reason", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.CONFIRMED));

    await expect(
      changeOrderStatus({
        orderId: ORDER_ID,
        nextStatus: EOrderStatus.CANCELED,
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "ORDER_CANCEL_REASON_REQUIRED",
    });

    await expect(
      changeOrderStatus({
        orderId: ORDER_ID,
        nextStatus: EOrderStatus.CANCELED,
        reason: "   ",
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "ORDER_CANCEL_REASON_REQUIRED",
    });

    expect(tx.order.update).not.toHaveBeenCalled();
  });

  it("stores the cancellation reason, note and timestamps", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.CONFIRMED));

    await changeOrderStatus({
      orderId: ORDER_ID,
      nextStatus: EOrderStatus.CANCELED,
      reason: "customer requested cancellation",
      note: "called support",
    });

    expect(tx.order.update).toHaveBeenCalledWith({
      where: { id: ORDER_ID },
      data: expect.objectContaining({
        status: EOrderStatus.CANCELED,
        canceledAt: expect.any(Date),
        cancelReason: "customer requested cancellation",
      }),
    });
    expect(tx.orderStatusHistory.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ notes: "called support" }),
    });
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "ORDER_STATUS_CANCELED",
        reason: "customer requested cancellation",
        newValues: {
          status: EOrderStatus.CANCELED,
          reason: "customer requested cancellation",
          note: "called support",
        },
      }),
    });
  });

  it("blocks cancellation while the order has an active shipment", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.CONFIRMED));
    tx.shipment.findFirst.mockResolvedValue({ id: "shipment-1" });

    await expect(
      changeOrderStatus({
        orderId: ORDER_ID,
        nextStatus: EOrderStatus.CANCELED,
        reason: "customer requested cancellation",
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_HAS_ACTIVE_SHIPMENT",
    });

    expect(tx.shipment.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ orderId: ORDER_ID }),
      }),
    );
    expect(tx.order.update).not.toHaveBeenCalled();
    expect(tx.orderStatusHistory.create).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("allows cancellation once the shipment is no longer active", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.CONFIRMED));
    tx.shipment.findFirst.mockResolvedValue(null);

    const result = await changeOrderStatus({
      orderId: ORDER_ID,
      nextStatus: EOrderStatus.CANCELED,
      reason: "customer requested cancellation",
    });

    expect(result.order.status).toBe(EOrderStatus.CANCELED);
    expect(tx.order.update).toHaveBeenCalled();
  });

  it("returns 404 when the order does not exist", async () => {
    tx.$queryRaw.mockResolvedValue([]);

    await expect(
      changeOrderStatus({
        orderId: "missing",
        nextStatus: EOrderStatus.CONFIRMED,
      }),
    ).rejects.toMatchObject({
      statusCode: 404,
      code: "ORDER_NOT_FOUND",
    });

    expect(tx.order.findUnique).not.toHaveBeenCalled();
  });

  it("rejects a same-status request from the HTTP action", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.CONFIRMED));

    await expect(
      changeOrderStatus({
        orderId: ORDER_ID,
        nextStatus: EOrderStatus.CONFIRMED,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_STATUS_UNCHANGED",
    });

    expect(tx.order.update).not.toHaveBeenCalled();
  });

  it("updates cached customer statistics when delivering", async () => {
    const existingFirstOrder = new Date("2025-12-01T00:00:00.000Z");
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.SHIPPED));
    tx.customer.findUnique.mockResolvedValue({
      firstOrderAt: existingFirstOrder,
    });

    await changeOrderStatus({
      orderId: ORDER_ID,
      nextStatus: EOrderStatus.DELIVERED,
    });

    expect(tx.order.update).toHaveBeenCalledWith({
      where: { id: ORDER_ID },
      data: expect.objectContaining({
        status: EOrderStatus.DELIVERED,
        deliveredAt: expect.any(Date),
      }),
    });
    expect(tx.customer.update).toHaveBeenCalledWith({
      where: { id: CUSTOMER_ID },
      data: {
        completedOrdersCount: { increment: 1 },
        totalSpent: { increment: expect.anything() },
        firstOrderAt: existingFirstOrder,
        lastOrderAt: expect.any(Date),
      },
    });
  });

  it("sets firstOrderAt on the first delivery", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.SHIPPED));
    tx.customer.findUnique.mockResolvedValue({ firstOrderAt: null });

    await changeOrderStatus({
      orderId: ORDER_ID,
      nextStatus: EOrderStatus.DELIVERED,
    });

    expect(tx.customer.update).toHaveBeenCalledWith({
      where: { id: CUSTOMER_ID },
      data: expect.objectContaining({
        firstOrderAt: expect.any(Date),
        lastOrderAt: expect.any(Date),
      }),
    });
  });

  it("does not audit a failed history write", async () => {
    tx.orderStatusHistory.create.mockRejectedValue(
      new Error("history insert failed"),
    );

    await expect(
      changeOrderStatus({
        orderId: ORDER_ID,
        nextStatus: EOrderStatus.CONFIRMED,
      }),
    ).rejects.toThrow("history insert failed");

    expect(tx.auditLog.create).not.toHaveBeenCalled();
    expect(tx.customer.update).not.toHaveBeenCalled();
  });
});

describe("markOrderDelivered", () => {
  it("is an idempotent no-op for an already delivered order", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.DELIVERED));

    await markOrderDelivered({ orderId: ORDER_ID });

    expect(tx.order.update).not.toHaveBeenCalled();
    expect(tx.orderStatusHistory.create).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
    expect(tx.customer.update).not.toHaveBeenCalled();
  });

  it("delegates to the shared status service from SHIPPED", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.SHIPPED));

    await markOrderDelivered({
      orderId: ORDER_ID,
      changedByEmployeeId: "employee-1",
      notes: "handed to customer",
    });

    expect(tx.order.update).toHaveBeenCalledWith({
      where: { id: ORDER_ID },
      data: expect.objectContaining({ status: EOrderStatus.DELIVERED }),
    });
    expect(tx.orderStatusHistory.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        toStatus: EOrderStatus.DELIVERED,
        notes: "handed to customer",
      }),
    });
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: "ORDER_STATUS_DELIVERED" }),
    });
    expect(tx.customer.update).toHaveBeenCalled();
  });

  it("rejects delivery from a status that is not deliverable", async () => {
    tx.order.findUnique.mockResolvedValue(baseOrder(EOrderStatus.CONFIRMED));

    await expect(markOrderDelivered({ orderId: ORDER_ID })).rejects.toMatchObject(
      {
        statusCode: 409,
        code: "ORDER_INVALID_STATUS_TRANSITION",
      },
    );

    expect(tx.order.update).not.toHaveBeenCalled();
  });
});
