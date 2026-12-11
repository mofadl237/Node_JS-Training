import {
  EOrderStatus,
  EPaymentMethod,
  EPaymentStatus,
  Prisma,
} from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const PAYMENT_ID = "payment-1";
const ORDER_ID = "order-1";
const EMPLOYEE_ID = "employee-1";

const mockPrisma = vi.hoisted(() => ({
  $transaction: vi.fn(),
}));

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));

const { confirmPayment, rejectPayment } = await import(
  "../../src/services/payment-review.service.js"
);

interface IPaymentOverrides {
  status?: EPaymentStatus;
  method?: EPaymentMethod;
  orderStatus?: EOrderStatus;
}

function makePayment(overrides: IPaymentOverrides = {}) {
  return {
    id: PAYMENT_ID,
    orderId: ORDER_ID,
    method: overrides.method ?? EPaymentMethod.ONLINE_TRANSFER,
    status: overrides.status ?? EPaymentStatus.PROOF_UPLOADED,
    amount: new Prisma.Decimal("150.0000"),
    confirmedAt: null,
    confirmedByEmployeeId: null,
    rejectionReason: null,
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    order: {
      id: ORDER_ID,
      status: overrides.orderStatus ?? EOrderStatus.RECEIVED,
    },
  };
}

function makeTx(overrides: IPaymentOverrides = {}) {
  const payment = makePayment(overrides);
  return {
    $queryRaw: vi.fn().mockResolvedValue([{ id: PAYMENT_ID }]),
    payment: {
      findUnique: vi.fn().mockResolvedValue(payment),
      update: vi.fn().mockImplementation(
        async (args: { data: Record<string, unknown> }) => ({
          ...payment,
          ...args.data,
        }),
      ),
    },
    order: {
      findUnique: vi.fn().mockResolvedValue({
        id: ORDER_ID,
        payments: [{ status: EPaymentStatus.CONFIRMED }],
      }),
      update: vi.fn().mockResolvedValue({ id: ORDER_ID }),
    },
    auditLog: {
      create: vi.fn().mockResolvedValue({ id: "audit-1" }),
    },
  };
}

let tx: ReturnType<typeof makeTx>;

function useTx(overrides: IPaymentOverrides = {}) {
  tx = makeTx(overrides);
  mockPrisma.$transaction.mockImplementation(
    async (callback: (client: typeof tx) => unknown) => callback(tx),
  );
  return tx;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("confirmPayment", () => {
  it("confirms a proof-uploaded transfer and refreshes the order in one transaction", async () => {
    useTx();

    const result = await confirmPayment(PAYMENT_ID, {
      employeeId: EMPLOYEE_ID,
      ipAddress: "127.0.0.1",
      userAgent: "vitest",
    });

    expect(tx.payment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: PAYMENT_ID },
        data: expect.objectContaining({
          status: EPaymentStatus.CONFIRMED,
          confirmedByEmployeeId: EMPLOYEE_ID,
          confirmedAt: expect.any(Date),
        }),
      }),
    );
    expect(tx.order.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: ORDER_ID } }),
    );
    expect(tx.order.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: ORDER_ID },
        data: { paymentStatus: EPaymentStatus.CONFIRMED },
      }),
    );
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorEmployeeId: EMPLOYEE_ID,
        action: "PAYMENT_CONFIRMED",
        module: "payments",
        entityType: "Payment",
        entityId: PAYMENT_ID,
        result: "SUCCESS",
        ipAddress: "127.0.0.1",
        userAgent: "vitest",
      }),
    });
    expect(result.payment.status).toBe(EPaymentStatus.CONFIRMED);
    expect(result.orderPaymentStatus).toBe(EPaymentStatus.CONFIRMED);
    expect(mockPrisma.$transaction).toHaveBeenCalledWith(expect.any(Function), {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  });

  it("returns 409 for an already confirmed payment without writing an audit entry", async () => {
    useTx({ status: EPaymentStatus.CONFIRMED });

    await expect(
      confirmPayment(PAYMENT_ID, { employeeId: EMPLOYEE_ID }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "PAYMENT_ALREADY_CONFIRMED",
    });
    expect(tx.payment.update).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("rejects payments that have no proof under review", async () => {
    useTx({ status: EPaymentStatus.PENDING });

    await expect(
      confirmPayment(PAYMENT_ID, { employeeId: EMPLOYEE_ID }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "PAYMENT_NOT_REVIEWABLE",
    });
  });

  it("never confirms COD payments through the transfer review path", async () => {
    useTx({ method: EPaymentMethod.COD });

    await expect(
      confirmPayment(PAYMENT_ID, { employeeId: EMPLOYEE_ID }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "PAYMENT_INVALID_METHOD",
    });
  });

  it("refuses to confirm a payment whose order is canceled", async () => {
    useTx({ orderStatus: EOrderStatus.CANCELED });

    await expect(
      confirmPayment(PAYMENT_ID, { employeeId: EMPLOYEE_ID }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_CANCELED",
    });
    expect(tx.payment.update).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("returns 404 when the payment does not exist", async () => {
    useTx();
    tx.$queryRaw.mockResolvedValue([]);

    await expect(
      confirmPayment(PAYMENT_ID, { employeeId: EMPLOYEE_ID }),
    ).rejects.toMatchObject({
      statusCode: 404,
      code: "PAYMENT_NOT_FOUND",
    });
  });

  it("propagates a failure from the audit write so the transaction aborts", async () => {
    useTx();
    tx.auditLog.create.mockRejectedValue(new Error("audit unavailable"));

    await expect(
      confirmPayment(PAYMENT_ID, { employeeId: EMPLOYEE_ID }),
    ).rejects.toThrow("audit unavailable");
  });
});

describe("rejectPayment", () => {
  it("rejects a proof-uploaded transfer with its reason and audits it", async () => {
    useTx();
    tx.order.findUnique.mockResolvedValue({
      id: ORDER_ID,
      payments: [{ status: EPaymentStatus.REJECTED }],
    });

    const result = await rejectPayment(
      PAYMENT_ID,
      "  amount does not match the order  ",
      { employeeId: EMPLOYEE_ID },
    );

    expect(tx.payment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: PAYMENT_ID },
        data: {
          status: EPaymentStatus.REJECTED,
          rejectionReason: "amount does not match the order",
        },
      }),
    );
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "PAYMENT_REJECTED",
        reason: "amount does not match the order",
        entityId: PAYMENT_ID,
      }),
    });
    expect(result.payment.status).toBe(EPaymentStatus.REJECTED);
    expect(result.orderPaymentStatus).toBe(EPaymentStatus.REJECTED);
  });

  it("requires a non-blank rejection reason", async () => {
    useTx();

    await expect(
      rejectPayment(PAYMENT_ID, "   ", { employeeId: EMPLOYEE_ID }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "PAYMENT_REJECTION_REASON_REQUIRED",
    });
    expect(tx.$queryRaw).not.toHaveBeenCalled();
    expect(tx.payment.update).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("refuses to reject a payment that is already confirmed", async () => {
    useTx({ status: EPaymentStatus.CONFIRMED });

    await expect(
      rejectPayment(PAYMENT_ID, "wrong amount", {
        employeeId: EMPLOYEE_ID,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "PAYMENT_ALREADY_CONFIRMED",
    });
    expect(tx.payment.update).not.toHaveBeenCalled();
  });
});
