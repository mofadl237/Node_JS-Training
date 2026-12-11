import {
  EPaymentMethod,
  EPaymentStatus,
  EShipmentStatus,
  Prisma,
} from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SHIPMENT_ID = "shipment-1";
const ORDER_ID = "order-1";
const PAYMENT_ID = "payment-1";
const EMPLOYEE_ID = "employee-1";

const mockPrisma = vi.hoisted(() => ({ $transaction: vi.fn() }));
const mockRefresh = vi.hoisted(() => vi.fn());
const mockAudit = vi.hoisted(() => vi.fn());

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));
vi.mock("../../src/services/order-payment-status.service.js", () => ({
  refreshOrderPaymentStatus: mockRefresh,
}));
vi.mock("../../src/services/payment-review-audit.service.js", () => ({
  writePaymentReviewAudit: mockAudit,
}));

const { settleCod } = await import(
  "../../src/services/cod-settlement.service.js"
);

interface IOverrides {
  status?: EShipmentStatus;
  codAmount?: Prisma.Decimal | null;
  settledAt?: Date | null;
  firstPayment?: Record<string, unknown> | null;
  anyCod?: Record<string, unknown> | null;
}

function makeTx(overrides: IOverrides = {}) {
  const payment = {
    id: PAYMENT_ID,
    orderId: ORDER_ID,
    method: EPaymentMethod.COD,
    status: EPaymentStatus.PENDING,
    amount: new Prisma.Decimal("150.0000"),
    confirmedAt: null,
    confirmedByEmployeeId: null,
  };
  const shipment = {
    id: SHIPMENT_ID,
    shipmentNumber: "SHP-2026-000001",
    orderId: ORDER_ID,
    carrierId: "carrier-1",
    trackingNumber: null,
    status: overrides.status ?? EShipmentStatus.DELIVERED,
    expectedCost: new Prisma.Decimal("50.0000"),
    actualCost: null,
    codAmount:
      overrides.codAmount === undefined
        ? new Prisma.Decimal("150.0000")
        : overrides.codAmount,
    codCollected: null,
    codSettledAt: overrides.settledAt ?? null,
    codSettlementReference: null,
    shippedAt: null,
    deliveredAt: new Date("2026-01-02T00:00:00.000Z"),
    etaMinDays: null,
    etaMaxDays: null,
    notes: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };
  const findFirst = vi.fn();
  if (overrides.firstPayment !== null) {
    findFirst.mockResolvedValueOnce(overrides.firstPayment ?? payment);
  } else {
    findFirst.mockResolvedValueOnce(null);
    findFirst.mockResolvedValueOnce(overrides.anyCod ?? null);
  }

  return {
    $queryRaw: vi.fn().mockResolvedValue([{ id: SHIPMENT_ID }]),
    shipment: {
      findUnique: vi.fn().mockResolvedValue({
        id: SHIPMENT_ID,
        orderId: ORDER_ID,
        status: shipment.status,
        codAmount: shipment.codAmount,
        codCollected: null,
        codSettledAt: shipment.codSettledAt,
      }),
      update: vi.fn().mockImplementation(
        async (args: { data: Record<string, unknown> }) => ({
          ...shipment,
          ...args.data,
        }),
      ),
    },
    payment: {
      findFirst,
      update: vi.fn().mockImplementation(
        async (args: { data: Record<string, unknown> }) => ({
          ...payment,
          ...args.data,
        }),
      ),
    },
    auditLog: { create: vi.fn().mockResolvedValue({ id: "audit-1" }) },
  };
}

let tx: ReturnType<typeof makeTx>;
function useTx(overrides: IOverrides = {}) {
  tx = makeTx(overrides);
  mockPrisma.$transaction.mockImplementation(
    async (callback: (client: typeof tx) => unknown) => callback(tx),
  );
  return tx;
}

const actor = { employeeId: EMPLOYEE_ID, ipAddress: "127.0.0.1", userAgent: "ua" };

beforeEach(() => {
  vi.clearAllMocks();
  mockRefresh.mockResolvedValue(EPaymentStatus.CONFIRMED);
  mockAudit.mockResolvedValue(undefined);
});

describe("settleCod", () => {
  it("settles a DELIVERED shipment and confirms its COD payment atomically", async () => {
    useTx();

    const result = await settleCod(
      SHIPMENT_ID,
      { reference: "  BANK-REF-1  " },
      actor,
    );

    expect(result.payment.status).toBe(EPaymentStatus.CONFIRMED);
    expect(result.orderPaymentStatus).toBe(EPaymentStatus.CONFIRMED);
    expect(result.shipment.codCollected?.toString()).toBe("150");
    expect(result.shipment.codSettledAt).toBeInstanceOf(Date);
    expect(tx.payment.update).toHaveBeenCalledWith({
      where: { id: PAYMENT_ID },
      data: expect.objectContaining({
        status: EPaymentStatus.CONFIRMED,
        confirmedByEmployeeId: EMPLOYEE_ID,
      }),
      select: expect.any(Object),
    });
    expect(mockRefresh).toHaveBeenCalledWith(ORDER_ID, tx);
    expect(tx.shipment.update).toHaveBeenCalledWith({
      where: { id: SHIPMENT_ID },
      data: expect.objectContaining({
        codCollected: expect.anything(),
        codSettledAt: expect.any(Date),
        codSettlementReference: "BANK-REF-1",
      }),
      select: expect.any(Object),
    });
    expect(mockAudit).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({
        action: "PAYMENT_CONFIRMED",
        reason: "COD_SETTLED",
        paymentId: PAYMENT_ID,
      }),
    );
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "SHIPMENT_COD_SETTLED",
        entityId: SHIPMENT_ID,
        newValues: expect.objectContaining({
          codCollected: "150",
          codSettlementReference: "BANK-REF-1",
          paymentId: PAYMENT_ID,
        }),
      }),
    });
  });

  it("rejects a shipment that is not DELIVERED", async () => {
    useTx({ status: EShipmentStatus.OUT_FOR_DELIVERY });

    await expect(
      settleCod(SHIPMENT_ID, { reference: "REF" }, actor),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPMENT_NOT_DELIVERED",
    });
  });

  it("rejects an already settled shipment", async () => {
    useTx({ settledAt: new Date() });

    await expect(
      settleCod(SHIPMENT_ID, { reference: "REF" }, actor),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "COD_ALREADY_SETTLED",
    });
  });

  it("rejects a shipment without a COD amount", async () => {
    useTx({ codAmount: null });

    await expect(
      settleCod(SHIPMENT_ID, { reference: "REF" }, actor),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPMENT_COD_AMOUNT_MISSING",
    });
  });

  it("rejects an order without a COD payment", async () => {
    useTx({ firstPayment: null, anyCod: null });

    await expect(
      settleCod(SHIPMENT_ID, { reference: "REF" }, actor),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_PAYMENT_NOT_COD",
    });
  });

  it("rejects a COD payment that is already confirmed", async () => {
    useTx({
      firstPayment: null,
      anyCod: { status: EPaymentStatus.CONFIRMED },
    });

    await expect(
      settleCod(SHIPMENT_ID, { reference: "REF" }, actor),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "COD_PAYMENT_ALREADY_CONFIRMED",
    });
  });

  it("requires a non-blank reference at the service boundary", async () => {
    useTx();

    await expect(
      settleCod(SHIPMENT_ID, { reference: "   " }, actor),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "COD_REFERENCE_REQUIRED",
    });
  });
});
