import {
  EInvoiceStatus,
  EOrderStatus,
  EPaymentMethod,
  EPaymentStatus,
  EShipmentStatus,
  Prisma,
} from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isDatabaseUp, prisma } from "../helpers/db.js";
import {
  createShipment,
  changeShipmentStatus,
} from "../../src/services/shipment-actions.service.js";
import { settleCod } from "../../src/services/cod-settlement.service.js";
import {
  issueInvoice,
  voidInvoice,
} from "../../src/services/invoice-actions.service.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`;

let customerId = "";
let employeeId = "";
let carrierId = "";
let fixtureCounter = 0;

const orderIds: string[] = [];
const shipmentIds: string[] = [];
const invoiceIds: string[] = [];
const paymentIds: string[] = [];

const actor = () => ({
  employeeId,
  ipAddress: "127.0.0.1",
  userAgent: "g4-integration",
});

interface IOrderOptions {
  status?: EOrderStatus;
  paymentStatus?: EPaymentStatus;
  withItem?: boolean;
  withAddress?: boolean;
}

async function createOrder(options: IOrderOptions = {}) {
  fixtureCounter += 1;
  const suffix = `${fixtureCounter}-${runId}`;
  const order = await prisma.order.create({
    data: {
      orderNumber: `ZZ-G4-${suffix}`,
      trackingToken: `zz-g4-token-${suffix}`,
      customerId,
      status: options.status ?? EOrderStatus.PREPARING,
      paymentStatus: options.paymentStatus ?? EPaymentStatus.PENDING,
      subtotal: new Prisma.Decimal("100.0000"),
      discountTotal: new Prisma.Decimal("0.0000"),
      shippingTotal: new Prisma.Decimal("20.0000"),
      taxTotal: new Prisma.Decimal("14.0000"),
      grandTotal: new Prisma.Decimal("134.0000"),
      ...(options.withItem
        ? {
            items: {
              create: [
                {
                  productNameArSnapshot: "منتج تجريبي",
                  productNameEnSnapshot: "Test Product",
                  packageNameArSnapshot: "باكدج",
                  packageNameEnSnapshot: "Package",
                  skuSnapshot: `ZZ-G4-SKU-${suffix}`,
                  quantity: new Prisma.Decimal("2.0000"),
                  unitPrice: new Prisma.Decimal("50.0000"),
                  taxRateSnapshot: new Prisma.Decimal("0.140000"),
                  taxAmount: new Prisma.Decimal("14.0000"),
                  lineTotal: new Prisma.Decimal("100.0000"),
                },
              ],
            },
          }
        : {}),
      ...(options.withAddress
        ? {
            addressSnapshot: {
              create: {
                recipientName: "Eman Ali",
                phone: "01111111111",
                governorate: "Cairo",
                city: "Nasr City",
                street: "Street 1",
              },
            },
          }
        : {}),
    },
  });
  orderIds.push(order.id);
  return order;
}

async function addPayment(
  orderId: string,
  method: EPaymentMethod,
  status = EPaymentStatus.PENDING,
) {
  const payment = await prisma.payment.create({
    data: {
      orderId,
      method,
      status,
      amount: new Prisma.Decimal("134.0000"),
    },
  });
  paymentIds.push(payment.id);
  return payment;
}

async function createShipmentFor(orderId: string, codAmount?: string) {
  const result = await createShipment(
    {
      orderId,
      carrierId,
      expectedCost: "50.0000",
      ...(codAmount ? { codAmount } : {}),
    },
    actor(),
  );
  shipmentIds.push(result.shipment.id);
  return result.shipment;
}

async function advanceToDelivered(shipmentId: string) {
  for (const status of [
    EShipmentStatus.PREPARING,
    EShipmentStatus.PICKED_UP,
    EShipmentStatus.IN_TRANSIT,
    EShipmentStatus.OUT_FOR_DELIVERY,
    EShipmentStatus.DELIVERED,
  ]) {
    await changeShipmentStatus(shipmentId, { status }, actor());
  }
}

describe.skipIf(!isDbUp)("G4 shipments, COD and invoices (integration)", () => {
  beforeAll(async () => {
    const employee = await prisma.employee.create({
      data: {
        fullName: "ZZ G4 Owner",
        email: `zz-g4-owner-${runId}@example.test`,
        passwordHash: "not-a-real-hash",
        role: "OWNER",
      },
    });
    employeeId = employee.id;

    const carrier = await prisma.shippingCarrier.create({
      data: { name: `ZZ G4 Carrier ${runId}`, code: `ZZ-G4-${runId}` },
    });
    carrierId = carrier.id;

    const customer = await prisma.customer.create({
      data: {
        phone: `zz-g4-${runId}`,
        firstName: "Eman",
        lastName: "Ali",
      },
    });
    customerId = customer.id;
  });

  afterAll(async () => {
    await prisma.$transaction(
      async (tx) => {
        await tx.$executeRawUnsafe("SET session_replication_role = replica");
        if (invoiceIds.length > 0) {
          await tx.invoiceLine.deleteMany({
            where: { invoiceId: { in: invoiceIds } },
          });
          await tx.invoice.deleteMany({ where: { id: { in: invoiceIds } } });
        }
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
          await tx.payment.deleteMany({
            where: { orderId: { in: orderIds } },
          });
          await tx.orderItem.deleteMany({
            where: { orderId: { in: orderIds } },
          });
          await tx.orderAddressSnapshot.deleteMany({
            where: { orderId: { in: orderIds } },
          });
          await tx.auditLog.deleteMany({
            where: { entityId: { in: orderIds } },
          });
          await tx.order.deleteMany({ where: { id: { in: orderIds } } });
        }
        await tx.auditLog.deleteMany({
          where: {
            OR: [
              { actorEmployeeId: employeeId },
              { entityId: { in: [...shipmentIds, ...invoiceIds, ...paymentIds] } },
            ],
          },
        });
        await tx.customer.deleteMany({ where: { id: customerId } });
        await tx.employee.deleteMany({ where: { id: employeeId } });
        await tx.shippingCarrier.deleteMany({ where: { id: carrierId } });
        await tx.$executeRawUnsafe("SET session_replication_role = DEFAULT");
      },
      { timeout: 30_000, maxWait: 30_000 },
    );
  });

  it("creates one active shipment, records history, and blocks a duplicate", async () => {
    const order = await createOrder();

    const shipment = await createShipmentFor(order.id, "150.0000");

    expect(shipment.status).toBe(EShipmentStatus.PENDING);
    expect(shipment.shipmentNumber).toMatch(/^SHP-\d{4}-\d{6}$/);
    const reloaded = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true },
    });
    expect(reloaded.status).toBe(EOrderStatus.PREPARING);

    const history = await prisma.shipmentStatusHistory.findMany({
      where: { shipmentId: shipment.id },
    });
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({
      fromStatus: null,
      toStatus: EShipmentStatus.PENDING,
    });

    await expect(createShipmentFor(order.id)).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPMENT_ACTIVE_EXISTS",
    });
  });

  it("runs the happy path to DELIVERED and keeps order status in sync", async () => {
    const order = await createOrder();
    const shipment = await createShipmentFor(order.id);

    await changeShipmentStatus(
      shipment.id,
      { status: EShipmentStatus.PREPARING },
      actor(),
    );
    await changeShipmentStatus(
      shipment.id,
      { status: EShipmentStatus.PICKED_UP },
      actor(),
    );
    let reloadedOrder = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true, shippedAt: true },
    });
    expect(reloadedOrder.status).toBe(EOrderStatus.SHIPPED);
    expect(reloadedOrder.shippedAt).toBeInstanceOf(Date);

    await changeShipmentStatus(
      shipment.id,
      { status: EShipmentStatus.IN_TRANSIT },
      actor(),
    );
    await changeShipmentStatus(
      shipment.id,
      { status: EShipmentStatus.OUT_FOR_DELIVERY },
      actor(),
    );
    await changeShipmentStatus(
      shipment.id,
      { status: EShipmentStatus.DELIVERED },
      actor(),
    );

    reloadedOrder = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true, deliveredAt: true },
    });
    expect(reloadedOrder.status).toBe(EOrderStatus.DELIVERED);
    expect(reloadedOrder.deliveredAt).toBeInstanceOf(Date);
    const reloadedShipment = await prisma.shipment.findUniqueOrThrow({
      where: { id: shipment.id },
    });
    expect(reloadedShipment.deliveredAt).toBeInstanceOf(Date);

    const historyCount = await prisma.shipmentStatusHistory.count({
      where: { shipmentId: shipment.id },
    });
    await expect(
      changeShipmentStatus(
        shipment.id,
        { status: EShipmentStatus.DELIVERED },
        actor(),
      ),
    ).rejects.toMatchObject({ code: "SHIPMENT_STATUS_UNCHANGED" });
    expect(
      await prisma.shipmentStatusHistory.count({
        where: { shipmentId: shipment.id },
      }),
    ).toBe(historyCount);
  });

  it("blocks cancellation after pickup (O-1)", async () => {
    const order = await createOrder();
    const shipment = await createShipmentFor(order.id);
    await changeShipmentStatus(
      shipment.id,
      { status: EShipmentStatus.PREPARING },
      actor(),
    );
    await changeShipmentStatus(
      shipment.id,
      { status: EShipmentStatus.PICKED_UP },
      actor(),
    );

    await expect(
      changeShipmentStatus(
        shipment.id,
        { status: EShipmentStatus.CANCELED },
        actor(),
      ),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPMENT_CANCEL_AFTER_PICKUP_BLOCKED",
    });

    const reloaded = await prisma.shipment.findUniqueOrThrow({
      where: { id: shipment.id },
      select: { status: true },
    });
    expect(reloaded.status).toBe(EShipmentStatus.PICKED_UP);
  });

  it("rolls back a shipment status change when the order transition fails", async () => {
    const order = await createOrder();
    const shipment = await createShipmentFor(order.id);
    await changeShipmentStatus(
      shipment.id,
      { status: EShipmentStatus.PREPARING },
      actor(),
    );
    await prisma.order.update({
      where: { id: order.id },
      data: { status: EOrderStatus.CANCELED },
    });

    await expect(
      changeShipmentStatus(
        shipment.id,
        { status: EShipmentStatus.PICKED_UP },
        actor(),
      ),
    ).rejects.toMatchObject({ code: "ORDER_INVALID_STATUS_TRANSITION" });

    const reloaded = await prisma.shipment.findUniqueOrThrow({
      where: { id: shipment.id },
      select: { status: true, shippedAt: true },
    });
    expect(reloaded.status).toBe(EShipmentStatus.PREPARING);
    expect(reloaded.shippedAt).toBeNull();
    expect(
      await prisma.shipmentStatusHistory.count({
        where: { shipmentId: shipment.id },
      }),
    ).toBe(2);
  });

  it("settles a delivered COD shipment exactly once", async () => {
    const order = await createOrder();
    await addPayment(order.id, EPaymentMethod.COD);
    const shipment = await createShipmentFor(order.id, "150.0000");
    await advanceToDelivered(shipment.id);

    const result = await settleCod(
      shipment.id,
      { reference: "  BANK-REF-G4  " },
      actor(),
    );
    expect(result.payment.status).toBe(EPaymentStatus.CONFIRMED);
    expect(result.orderPaymentStatus).toBe(EPaymentStatus.CONFIRMED);

    const reloaded = await prisma.shipment.findUniqueOrThrow({
      where: { id: shipment.id },
    });
    expect(reloaded.codCollected?.toString()).toBe("150");
    expect(reloaded.codSettledAt).toBeInstanceOf(Date);
    expect(reloaded.codSettlementReference).toBe("BANK-REF-G4");

    const reloadedOrder = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { paymentStatus: true },
    });
    expect(reloadedOrder.paymentStatus).toBe(EPaymentStatus.CONFIRMED);

    await expect(
      settleCod(shipment.id, { reference: "AGAIN" }, actor()),
    ).rejects.toMatchObject({ code: "COD_ALREADY_SETTLED" });
  });

  it("refuses COD settlement for an online transfer order", async () => {
    const order = await createOrder();
    await addPayment(order.id, EPaymentMethod.ONLINE_TRANSFER);
    const shipment = await createShipmentFor(order.id, "150.0000");
    await advanceToDelivered(shipment.id);

    await expect(
      settleCod(shipment.id, { reference: "REF" }, actor()),
    ).rejects.toMatchObject({ code: "ORDER_PAYMENT_NOT_COD" });

    const reloaded = await prisma.shipment.findUniqueOrThrow({
      where: { id: shipment.id },
      select: { codSettledAt: true },
    });
    expect(reloaded.codSettledAt).toBeNull();
  });

  it("issues, voids and reissues an invoice with snapshotted lines", async () => {
    const order = await createOrder({
      status: EOrderStatus.CONFIRMED,
      paymentStatus: EPaymentStatus.CONFIRMED,
      withItem: true,
      withAddress: true,
    });

    const invoice = await issueInvoice(order.id, actor());
    invoiceIds.push(invoice.id);
    expect(invoice.status).toBe(EInvoiceStatus.ISSUED);
    expect(invoice.invoiceNumber).toMatch(/^INV-\d{4}-\d{6}$/);
    expect(invoice.customerName).toBe("Eman Ali");
    expect(invoice.customerPhone).toBe(`zz-g4-${runId}`);

    const lines = await prisma.invoiceLine.findMany({
      where: { invoiceId: invoice.id },
    });
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      descriptionAr: "منتج تجريبي - باكدج",
      descriptionEn: "Test Product - Package",
      sku: expect.stringContaining("ZZ-G4-SKU-"),
    });

    await expect(issueInvoice(order.id, actor())).rejects.toMatchObject({
      code: "INVOICE_ALREADY_ISSUED",
    });

    const voided = await voidInvoice(
      invoice.id,
      { reason: "  wrong buyer  " },
      actor(),
    );
    expect(voided.status).toBe(EInvoiceStatus.VOID);
    expect(voided.voidReason).toBe("wrong buyer");

    const reissued = await issueInvoice(order.id, actor());
    invoiceIds.push(reissued.id);
    expect(reissued.id).not.toBe(invoice.id);
    expect(reissued.status).toBe(EInvoiceStatus.ISSUED);
  });

  it("refuses to invoice an unpaid order", async () => {
    const order = await createOrder({
      status: EOrderStatus.CONFIRMED,
      paymentStatus: EPaymentStatus.PENDING,
      withItem: true,
    });

    await expect(issueInvoice(order.id, actor())).rejects.toMatchObject({
      statusCode: 409,
      code: "INVOICE_PAYMENT_NOT_CONFIRMED",
    });
  });
});
