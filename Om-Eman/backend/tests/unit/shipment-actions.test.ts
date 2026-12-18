import {
  EOrderStatus,
  EShipmentStatus,
  Prisma,
} from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ORDER_ID = "order-1";
const SHIPMENT_ID = "shipment-1";
const CARRIER_ID = "carrier-1";
const EMPLOYEE_ID = "employee-1";

const mockPrisma = vi.hoisted(() => ({
  $transaction: vi.fn(),
}));
const mockAllocate = vi.hoisted(() => vi.fn());
const mockChangeOrderStatus = vi.hoisted(() => vi.fn());

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));
vi.mock("../../src/services/document-number.service.js", () => ({
  allocateDocumentNumber: mockAllocate,
}));
vi.mock("../../src/services/order-status.service.js", () => ({
  changeOrderStatus: mockChangeOrderStatus,
}));

const { createShipment, changeShipmentStatus } = await import(
  "../../src/services/shipment-actions.service.js"
);

interface ITxOverrides {
  orderStatus?: EOrderStatus;
  shipmentStatus?: EShipmentStatus;
  activeCount?: number;
  carrierMissing?: boolean;
  online?: boolean;
}

function makeTx(overrides: ITxOverrides = {}) {
  const shipment = {
    id: SHIPMENT_ID,
    shipmentNumber: "SHP-2026-000001",
    orderId: ORDER_ID,
    carrierId: CARRIER_ID,
    trackingNumber: null,
    status: overrides.shipmentStatus ?? EShipmentStatus.PENDING,
    expectedCost: null,
    actualCost: null,
    codAmount: null,
    codCollected: null,
    codSettledAt: null,
    codSettlementReference: null,
    shippedAt: null,
    deliveredAt: null,
    etaMinDays: null,
    etaMaxDays: null,
    notes: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };
  return {
    $queryRaw: vi.fn().mockResolvedValue([{ id: SHIPMENT_ID }]),
    order: {
      findUnique: vi.fn().mockResolvedValue({
        id: ORDER_ID,
        status: overrides.orderStatus ?? EOrderStatus.PREPARING,
        grandTotal: new Prisma.Decimal("225.0000"),
        payments: overrides.online ? [{ method: "ONLINE_TRANSFER", status: "CONFIRMED" }] : [{ method: "COD", status: "PENDING" }],
      }),
      update: vi.fn(),
    },
    shipment: {
      count: vi.fn().mockResolvedValue(overrides.activeCount ?? 0),
      findUnique: vi.fn().mockResolvedValue({
        id: SHIPMENT_ID,
        orderId: ORDER_ID,
        status: overrides.shipmentStatus ?? EShipmentStatus.PENDING,
        shippedAt: null,
      }),
      create: vi.fn().mockResolvedValue(shipment),
      update: vi.fn().mockImplementation(
        async (args: { data: Record<string, unknown> }) => ({
          ...shipment,
          ...args.data,
        }),
      ),
    },
    shippingCarrier: {
      findUnique: vi
        .fn()
        .mockResolvedValue(overrides.carrierMissing ? null : { id: CARRIER_ID }),
    },
    shipmentStatusHistory: {
      create: vi.fn().mockResolvedValue({ id: "history-1" }),
    },
    auditLog: {
      create: vi.fn().mockResolvedValue({ id: "audit-1" }),
    },
  };
}

let tx: ReturnType<typeof makeTx>;

function useTx(overrides: ITxOverrides = {}) {
  tx = makeTx(overrides);
  mockPrisma.$transaction.mockImplementation(
    async (callback: (client: typeof tx) => unknown) => callback(tx),
  );
  return tx;
}

const actor = { employeeId: EMPLOYEE_ID, ipAddress: "127.0.0.1", userAgent: "ua" };

beforeEach(() => {
  vi.clearAllMocks();
  mockAllocate.mockResolvedValue("SHP-2026-000001");
  mockChangeOrderStatus.mockResolvedValue({
    order: { id: ORDER_ID, status: EOrderStatus.SHIPPED },
    fromStatus: EOrderStatus.PREPARING,
    toStatus: EOrderStatus.SHIPPED,
    changed: true,
    allowedNextStatuses: [EOrderStatus.DELIVERED],
  });
});

describe("createShipment", () => {
  it("never collects cash again on a confirmed online payment", async () => {
    useTx({ online: true });
    await createShipment({ orderId: ORDER_ID, carrierId: CARRIER_ID, expectedCost: "75", codAmount: "225" }, actor);
    expect(tx.shipment.create.mock.calls[0]?.[0].data.codAmount).toBeNull();
  });
  it("creates a PENDING shipment with a server number, history and audit, without touching the order", async () => {
    useTx();

    const result = await createShipment(
      {
        orderId: ORDER_ID,
        carrierId: CARRIER_ID,
        expectedCost: "50.0000",
        codAmount: "150.0000",
      },
      actor,
    );

    expect(result.shipment.status).toBe(EShipmentStatus.PENDING);
    expect(mockAllocate).toHaveBeenCalledWith(tx, {
      documentType: "SHIPMENT",
      prefix: "SHP",
    });
    expect(tx.shipment.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        shipmentNumber: "SHP-2026-000001",
        orderId: ORDER_ID,
        carrierId: CARRIER_ID,
        expectedCost: expect.anything(),
        codAmount: new Prisma.Decimal("225"),
      }),
      select: expect.any(Object),
    });
    expect(tx.shipmentStatusHistory.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        shipmentId: SHIPMENT_ID,
        fromStatus: null,
        toStatus: EShipmentStatus.PENDING,
        changedByEmployeeId: EMPLOYEE_ID,
      }),
    });
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "SHIPMENT_CREATED",
        module: "shipments",
        entityType: "Shipment",
        entityId: SHIPMENT_ID,
      }),
    });
    expect(tx.order.update).not.toHaveBeenCalled();
  });

  it("rejects an order that is not PREPARING", async () => {
    useTx({ orderStatus: EOrderStatus.CONFIRMED });

    await expect(
      createShipment(
        { orderId: ORDER_ID, carrierId: CARRIER_ID, expectedCost: "10" },
        actor,
      ),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_NOT_PREPARING",
    });
    expect(mockAllocate).not.toHaveBeenCalled();
  });

  it("rejects a second active shipment", async () => {
    useTx({ activeCount: 1 });

    await expect(
      createShipment(
        { orderId: ORDER_ID, carrierId: CARRIER_ID, expectedCost: "10" },
        actor,
      ),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPMENT_ACTIVE_EXISTS",
    });
    expect(tx.shipment.create).not.toHaveBeenCalled();
  });

  it("rejects a missing carrier", async () => {
    useTx({ carrierMissing: true });

    await expect(
      createShipment(
        { orderId: ORDER_ID, carrierId: CARRIER_ID, expectedCost: "10" },
        actor,
      ),
    ).rejects.toMatchObject({
      statusCode: 404,
      code: "SHIPPING_CARRIER_NOT_FOUND",
    });
  });
});

describe("changeShipmentStatus", () => {
  it("moves the order to SHIPPED on PICKED_UP inside the same transaction", async () => {
    useTx({ shipmentStatus: EShipmentStatus.PREPARING });

    const result = await changeShipmentStatus(
      SHIPMENT_ID,
      { status: EShipmentStatus.PICKED_UP },
      actor,
    );

    expect(result.shipment.status).toBe(EShipmentStatus.PICKED_UP);
    expect(tx.shipment.update).toHaveBeenCalledWith({
      where: { id: SHIPMENT_ID },
      data: expect.objectContaining({
        status: EShipmentStatus.PICKED_UP,
        shippedAt: expect.any(Date),
      }),
      select: expect.any(Object),
    });
    expect(mockChangeOrderStatus).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: ORDER_ID,
        nextStatus: EOrderStatus.SHIPPED,
        changedByEmployeeId: EMPLOYEE_ID,
      }),
      { tx, allowSameStatusNoop: true },
    );
    expect(tx.shipmentStatusHistory.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        fromStatus: EShipmentStatus.PREPARING,
        toStatus: EShipmentStatus.PICKED_UP,
      }),
    });
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "SHIPMENT_STATUS_PICKED_UP",
        newValues: expect.objectContaining({
          status: EShipmentStatus.PICKED_UP,
          orderStatus: EOrderStatus.SHIPPED,
        }),
      }),
    });
  });

  it("rejects the same status without duplicate history or audit", async () => {
    useTx({ shipmentStatus: EShipmentStatus.PENDING });

    await expect(
      changeShipmentStatus(
        SHIPMENT_ID,
        { status: EShipmentStatus.PENDING },
        actor,
      ),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPMENT_STATUS_UNCHANGED",
    });
    expect(tx.shipmentStatusHistory.create).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("blocks cancellation after PICKED_UP (O-1)", async () => {
    useTx({ shipmentStatus: EShipmentStatus.PICKED_UP });

    await expect(
      changeShipmentStatus(
        SHIPMENT_ID,
        { status: EShipmentStatus.CANCELED },
        actor,
      ),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED",
    });
    expect(tx.shipment.update).not.toHaveBeenCalled();
  });

  it("rejects an illegal jump", async () => {
    useTx({ shipmentStatus: EShipmentStatus.PENDING });

    await expect(
      changeShipmentStatus(
        SHIPMENT_ID,
        { status: EShipmentStatus.DELIVERED },
        actor,
      ),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPMENT_INVALID_STATUS_TRANSITION",
    });
  });

  it("propagates an order transition failure so the transaction rolls back", async () => {
    useTx({ shipmentStatus: EShipmentStatus.PREPARING });
    mockChangeOrderStatus.mockRejectedValue(
      Object.assign(new Error("bad order transition"), {
        statusCode: 409,
        code: "ORDER_INVALID_STATUS_TRANSITION",
      }),
    );

    await expect(
      changeShipmentStatus(
        SHIPMENT_ID,
        { status: EShipmentStatus.PICKED_UP },
        actor,
      ),
    ).rejects.toMatchObject({
      code: "ORDER_INVALID_STATUS_TRANSITION",
    });
  });
});
