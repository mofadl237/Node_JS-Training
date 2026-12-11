import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  EEmployeeRole,
  EOrderStatus,
  EPaymentMethod,
  EPaymentStatus,
  Prisma,
} from "@prisma/client";
import { isDatabaseUp, prisma } from "../helpers/db.js";
import {
  confirmPayment,
  rejectPayment,
} from "../../src/services/payment-review.service.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`;
const customerPhone = `zz-d13-g3-${runId}`;

let customerId = "";
let employeeId = "";
const orderIds: string[] = [];
const paymentIds: string[] = [];

async function createOrder(
  suffix: string,
  status: EOrderStatus = EOrderStatus.RECEIVED,
  paymentStatus: EPaymentStatus = EPaymentStatus.PROOF_UPLOADED,
) {
  const order = await prisma.order.create({
    data: {
      orderNumber: `ZZ-G3-${suffix}-${runId}`,
      trackingToken: `zz-g3-token-${suffix}-${runId}`,
      customerId,
      status,
      paymentStatus,
      grandTotal: new Prisma.Decimal("150.0000"),
      ...(status === EOrderStatus.CANCELED ? { canceledAt: new Date() } : {}),
    },
  });
  orderIds.push(order.id);
  return order;
}

async function addPayment(
  orderId: string,
  status: EPaymentStatus = EPaymentStatus.PROOF_UPLOADED,
  method: EPaymentMethod = EPaymentMethod.ONLINE_TRANSFER,
) {
  const payment = await prisma.payment.create({
    data: {
      orderId,
      method,
      status,
      amount: new Prisma.Decimal("150.0000"),
      proofImageUrl: "https://example.test/proof.jpg",
      proofUploadedAt: new Date(),
    },
  });
  paymentIds.push(payment.id);
  return payment;
}

async function loadOrderPaymentStatus(orderId: string) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    select: { paymentStatus: true },
  });
  return order.paymentStatus;
}

async function countAudits(entityId: string, action?: string) {
  return prisma.auditLog.count({
    where: { entityId, ...(action ? { action } : {}) },
  });
}

describe.skipIf(!isDbUp)("payment review (integration)", () => {
  beforeAll(async () => {
    const customer = await prisma.customer.create({
      data: { phone: customerPhone, firstName: "ZZ G3 Customer" },
    });
    customerId = customer.id;

    const employee = await prisma.employee.create({
      data: {
        fullName: "ZZ G3 Reviewer",
        email: `zz-d13-g3-${runId}@example.test`,
        passwordHash: "zz-test-hash",
        role: EEmployeeRole.OWNER,
      },
    });
    employeeId = employee.id;
  });

  afterAll(async () => {
    await prisma.$transaction(
      async (tx) => {
        // AuditLog has an append-only trigger; the established test cleanup
        // pattern disables user triggers for the session.
        await tx.$executeRawUnsafe("SET session_replication_role = replica");
        if (paymentIds.length > 0) {
          await tx.auditLog.deleteMany({
            where: { entityId: { in: paymentIds } },
          });
          await tx.payment.deleteMany({ where: { id: { in: paymentIds } } });
        }
        if (orderIds.length > 0) {
          await tx.order.deleteMany({ where: { id: { in: orderIds } } });
        }
        if (customerId) {
          await tx.customer.deleteMany({ where: { id: customerId } });
        }
        if (employeeId) {
          await tx.employee.deleteMany({ where: { id: employeeId } });
        }
        await tx.$executeRawUnsafe("SET session_replication_role = DEFAULT");
      },
      { timeout: 30_000, maxWait: 30_000 },
    );
  });

  it("confirms a proof-uploaded transfer, refreshes the order and audits it", async () => {
    const order = await createOrder("confirm");
    const payment = await addPayment(order.id);

    const result = await confirmPayment(payment.id, {
      employeeId,
      ipAddress: "127.0.0.1",
      userAgent: "vitest",
    });

    expect(result.payment.status).toBe(EPaymentStatus.CONFIRMED);
    expect(result.payment.confirmedAt).toBeInstanceOf(Date);
    expect(result.payment.confirmedByEmployeeId).toBe(employeeId);
    expect(result.orderPaymentStatus).toBe(EPaymentStatus.CONFIRMED);
    expect(await loadOrderPaymentStatus(order.id)).toBe(
      EPaymentStatus.CONFIRMED,
    );

    const audits = await prisma.auditLog.findMany({
      where: { entityId: payment.id },
    });
    expect(audits).toHaveLength(1);
    expect(audits[0]).toMatchObject({
      actorEmployeeId: employeeId,
      action: "PAYMENT_CONFIRMED",
      module: "payments",
      entityType: "Payment",
      result: "SUCCESS",
      oldValues: { status: EPaymentStatus.PROOF_UPLOADED },
      newValues: {
        status: EPaymentStatus.CONFIRMED,
        orderPaymentStatus: EPaymentStatus.CONFIRMED,
      },
      ipAddress: "127.0.0.1",
      userAgent: "vitest",
    });
  });

  it("returns 409 on a duplicate confirm without a second audit entry", async () => {
    const order = await createOrder("duplicate");
    const payment = await addPayment(order.id);

    await confirmPayment(payment.id, { employeeId });
    const auditCountAfterFirst = await countAudits(payment.id);

    await expect(
      confirmPayment(payment.id, { employeeId }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "PAYMENT_ALREADY_CONFIRMED",
    });

    expect(await countAudits(payment.id)).toBe(auditCountAfterFirst);
    const reloaded = await prisma.payment.findUniqueOrThrow({
      where: { id: payment.id },
      select: { status: true },
    });
    expect(reloaded.status).toBe(EPaymentStatus.CONFIRMED);
  });

  it("rejects a proof-uploaded transfer with a trimmed reason and refreshes the order", async () => {
    const order = await createOrder("reject");
    const payment = await addPayment(order.id);

    const result = await rejectPayment(
      payment.id,
      "  amount does not match the order  ",
      { employeeId },
    );

    expect(result.payment.status).toBe(EPaymentStatus.REJECTED);
    expect(result.payment.rejectionReason).toBe(
      "amount does not match the order",
    );
    expect(result.orderPaymentStatus).toBe(EPaymentStatus.REJECTED);
    expect(await loadOrderPaymentStatus(order.id)).toBe(
      EPaymentStatus.REJECTED,
    );

    const audits = await prisma.auditLog.findMany({
      where: { entityId: payment.id },
    });
    expect(audits).toHaveLength(1);
    expect(audits[0]).toMatchObject({
      action: "PAYMENT_REJECTED",
      reason: "amount does not match the order",
      oldValues: { status: EPaymentStatus.PROOF_UPLOADED },
      newValues: {
        status: EPaymentStatus.REJECTED,
        rejectionReason: "amount does not match the order",
      },
    });
  });

  it("requires a reason before rejecting", async () => {
    const order = await createOrder("blank-reason");
    const payment = await addPayment(order.id);

    await expect(
      rejectPayment(payment.id, "   ", { employeeId }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "PAYMENT_REJECTION_REASON_REQUIRED",
    });

    const reloaded = await prisma.payment.findUniqueOrThrow({
      where: { id: payment.id },
      select: { status: true },
    });
    expect(reloaded.status).toBe(EPaymentStatus.PROOF_UPLOADED);
    expect(await countAudits(payment.id)).toBe(0);
  });

  it("refuses to confirm a payment of a canceled order", async () => {
    const order = await createOrder(
      "canceled",
      EOrderStatus.CANCELED,
      EPaymentStatus.PROOF_UPLOADED,
    );
    const payment = await addPayment(order.id);

    await expect(
      confirmPayment(payment.id, { employeeId }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_CANCELED",
    });

    const reloaded = await prisma.payment.findUniqueOrThrow({
      where: { id: payment.id },
      select: { status: true },
    });
    expect(reloaded.status).toBe(EPaymentStatus.PROOF_UPLOADED);
    expect(await countAudits(payment.id)).toBe(0);
  });

  it("serializes concurrent reviews so exactly one confirm wins", async () => {
    const order = await createOrder("race");
    const payment = await addPayment(order.id);

    const results = await Promise.allSettled([
      confirmPayment(payment.id, { employeeId }),
      confirmPayment(payment.id, { employeeId }),
    ]);

    const fulfilled = results.filter((item) => item.status === "fulfilled");
    const rejected = results.find((item) => item.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toBeDefined();
    if (rejected?.status === "rejected") {
      expect(rejected.reason).toMatchObject({ statusCode: 409 });
    }
    expect(await countAudits(payment.id, "PAYMENT_CONFIRMED")).toBe(1);
  });

  it("keeps the order under review while another proof is still uploaded", async () => {
    const order = await createOrder("partial");
    const first = await addPayment(order.id);
    const second = await addPayment(order.id);

    await rejectPayment(first.id, "first attempt is blurry", { employeeId });
    expect(await loadOrderPaymentStatus(order.id)).toBe(
      EPaymentStatus.PROOF_UPLOADED,
    );

    await rejectPayment(second.id, "second attempt is blurry", { employeeId });
    expect(await loadOrderPaymentStatus(order.id)).toBe(
      EPaymentStatus.REJECTED,
    );
  });

  it("rolls back the payment and order cache when the audit trail cannot be written", async () => {
    const order = await createOrder("rollback");
    const payment = await addPayment(order.id);

    await expect(
      confirmPayment(payment.id, {
        employeeId: "zz-d13-g3-missing-employee",
      }),
    ).rejects.toBeTruthy();

    const reloaded = await prisma.payment.findUniqueOrThrow({
      where: { id: payment.id },
      select: { status: true, confirmedAt: true, confirmedByEmployeeId: true },
    });
    expect(reloaded).toEqual({
      status: EPaymentStatus.PROOF_UPLOADED,
      confirmedAt: null,
      confirmedByEmployeeId: null,
    });
    expect(await loadOrderPaymentStatus(order.id)).toBe(
      EPaymentStatus.PROOF_UPLOADED,
    );
    expect(await countAudits(payment.id)).toBe(0);
  });
});
