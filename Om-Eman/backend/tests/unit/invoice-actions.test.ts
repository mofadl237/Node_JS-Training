import {
  EInvoiceStatus,
  EOrderStatus,
  EPaymentStatus,
  Prisma,
} from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ORDER_ID = "order-1";
const INVOICE_ID = "invoice-1";
const EMPLOYEE_ID = "employee-1";

const mockPrisma = vi.hoisted(() => ({ $transaction: vi.fn() }));
const mockAllocate = vi.hoisted(() => vi.fn());

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));
vi.mock("../../src/services/document-number.service.js", () => ({
  allocateDocumentNumber: mockAllocate,
}));

const { issueInvoice, voidInvoice } = await import(
  "../../src/services/invoice-actions.service.js"
);

interface IOverrides {
  orderStatus?: EOrderStatus;
  paymentStatus?: EPaymentStatus;
  existingInvoice?: boolean;
  invoiceStatus?: EInvoiceStatus;
  firstName?: string | null;
  phone?: string | null;
  addressPhone?: string;
}

function makeOrder(overrides: IOverrides = {}) {
  return {
    id: ORDER_ID,
    status: overrides.orderStatus ?? EOrderStatus.CONFIRMED,
    paymentStatus: overrides.paymentStatus ?? EPaymentStatus.CONFIRMED,
    subtotal: new Prisma.Decimal("100.0000"),
    discountTotal: new Prisma.Decimal("5.0000"),
    shippingTotal: new Prisma.Decimal("20.0000"),
    taxTotal: new Prisma.Decimal("14.0000"),
    grandTotal: new Prisma.Decimal("129.0000"),
    customer: {
      firstName:
        overrides.firstName === undefined ? "Eman" : overrides.firstName,
      lastName: "Ali",
      phone: overrides.phone === undefined ? "01000000000" : overrides.phone,
      email: "eman@example.test",
    },
    addressSnapshot: {
      id: "address-1",
      orderId: ORDER_ID,
      recipientName: "Eman Ali",
      phone: overrides.addressPhone ?? "01111111111",
      governorate: "Cairo",
      city: "Nasr City",
      district: null,
      street: "Street 1",
      building: null,
      floor: null,
      landmark: null,
      latitude: null,
      longitude: null,
      sourceAddressId: null,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    },
    items: [
      {
        id: "item-1",
        productPackageId: "package-1",
        productNameArSnapshot: "منتج",
        productNameEnSnapshot: "Product",
        packageNameArSnapshot: "باكدج",
        packageNameEnSnapshot: "Package",
        skuSnapshot: "SKU-1",
        quantity: new Prisma.Decimal("2.0000"),
        unitPrice: new Prisma.Decimal("50.0000"),
        discountAmount: new Prisma.Decimal("0.0000"),
        taxRateSnapshot: new Prisma.Decimal("0.140000"),
        taxAmount: new Prisma.Decimal("14.0000"),
        lineTotal: new Prisma.Decimal("100.0000"),
      },
    ],
    invoices: overrides.existingInvoice ? [{ id: "old-invoice" }] : [],
  };
}

function makeInvoice(status = EInvoiceStatus.ISSUED) {
  return {
    id: INVOICE_ID,
    invoiceNumber: "INV-2026-000001",
    orderId: ORDER_ID,
    status,
    issuedAt: new Date("2026-01-02T00:00:00.000Z"),
    issuedByEmployeeId: EMPLOYEE_ID,
    sellerName: "Om Eman",
    sellerTaxNumber: null,
    customerName: "Eman Ali",
    customerPhone: "01000000000",
    customerEmail: "eman@example.test",
    addressSnapshot: null,
    subtotal: new Prisma.Decimal("100.0000"),
    discountTotal: new Prisma.Decimal("5.0000"),
    shippingTotal: new Prisma.Decimal("20.0000"),
    taxTotal: new Prisma.Decimal("14.0000"),
    grandTotal: new Prisma.Decimal("129.0000"),
    taxRateSnapshot: new Prisma.Decimal("0.140000"),
    notes: null,
    voidedAt: null,
    voidReason: null,
    pdfUrl: null,
    pdfGeneratedAt: null,
    createdAt: new Date("2026-01-02T00:00:00.000Z"),
    updatedAt: new Date("2026-01-02T00:00:00.000Z"),
  };
}

function makeTx(overrides: IOverrides = {}) {
  const invoice = makeInvoice(overrides.invoiceStatus);
  return {
    $queryRaw: vi.fn().mockResolvedValue([{ id: ORDER_ID }]),
    order: {
      findUnique: vi.fn().mockResolvedValue(makeOrder(overrides)),
      update: vi.fn(),
    },
    invoice: {
      create: vi.fn().mockResolvedValue(invoice),
      findUnique: vi.fn().mockResolvedValue({ id: INVOICE_ID, status: invoice.status }),
      update: vi.fn().mockImplementation(
        async (args: { data: Record<string, unknown> }) => ({
          ...invoice,
          ...args.data,
        }),
      ),
    },
    invoiceLine: {
      createMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
    systemSetting: {
      findUnique: vi
        .fn()
        .mockResolvedValue({ value: { rate: 0.14 } }),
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
  mockAllocate.mockResolvedValue("INV-2026-000001");
});

describe("issueInvoice", () => {
  it("issues one invoice with snapshotted lines and an audit entry in one transaction", async () => {
    useTx();

    const invoice = await issueInvoice(ORDER_ID, actor);

    expect(invoice.invoiceNumber).toBe("INV-2026-000001");
    expect(mockAllocate).toHaveBeenCalledWith(tx, {
      documentType: "INVOICE",
      prefix: "INV",
    });
    expect(tx.invoice.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        invoiceNumber: "INV-2026-000001",
        orderId: ORDER_ID,
        status: EInvoiceStatus.ISSUED,
        issuedByEmployeeId: EMPLOYEE_ID,
        customerName: "Eman Ali",
        customerPhone: "01000000000",
        taxRateSnapshot: expect.anything(),
      }),
      select: expect.any(Object),
    });
    expect(tx.invoiceLine.createMany).toHaveBeenCalledWith({
      data: [
        expect.objectContaining({
          invoiceId: INVOICE_ID,
          orderItemId: "item-1",
          descriptionAr: "منتج - باكدج",
          descriptionEn: "Product - Package",
          sku: "SKU-1",
        }),
      ],
    });
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "INVOICE_ISSUED",
        module: "invoices",
        entityId: INVOICE_ID,
      }),
    });
    expect(tx.order.update).not.toHaveBeenCalled();
  });

  it("falls back to the address snapshot name and phone", async () => {
    useTx({ firstName: null, phone: null, addressPhone: "01222222222" });

    await issueInvoice(ORDER_ID, actor);

    expect(tx.invoice.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        customerName: "Ali",
        customerPhone: "01222222222",
      }),
      select: expect.any(Object),
    });
  });

  it("rejects a non-invoiceable order status", async () => {
    useTx({ orderStatus: EOrderStatus.RECEIVED });

    await expect(issueInvoice(ORDER_ID, actor)).rejects.toMatchObject({
      statusCode: 409,
      code: "ORDER_NOT_INVOICEABLE",
    });
    expect(mockAllocate).not.toHaveBeenCalled();
  });

  it("rejects an unconfirmed payment", async () => {
    useTx({ paymentStatus: EPaymentStatus.PENDING });

    await expect(issueInvoice(ORDER_ID, actor)).rejects.toMatchObject({
      statusCode: 409,
      code: "INVOICE_PAYMENT_NOT_CONFIRMED",
    });
  });

  it("rejects a second ISSUED invoice", async () => {
    useTx({ existingInvoice: true });

    await expect(issueInvoice(ORDER_ID, actor)).rejects.toMatchObject({
      statusCode: 409,
      code: "INVOICE_ALREADY_ISSUED",
    });
  });

  it("maps a database unique violation to INVOICE_ALREADY_ISSUED", async () => {
    mockPrisma.$transaction.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("unique", {
        code: "P2002",
        clientVersion: "test",
      }),
    );

    await expect(issueInvoice(ORDER_ID, actor)).rejects.toMatchObject({
      statusCode: 409,
      code: "INVOICE_ALREADY_ISSUED",
    });
  });
});

describe("voidInvoice", () => {
  it("voids an ISSUED invoice with a reason and audit", async () => {
    useTx();

    const invoice = await voidInvoice(
      INVOICE_ID,
      { reason: "  wrong buyer  " },
      actor,
    );

    expect(invoice.status).toBe(EInvoiceStatus.VOID);
    expect(tx.invoice.update).toHaveBeenCalledWith({
      where: { id: INVOICE_ID },
      data: expect.objectContaining({
        status: EInvoiceStatus.VOID,
        voidedAt: expect.any(Date),
        voidReason: "wrong buyer",
      }),
      select: expect.any(Object),
    });
    expect(tx.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: "INVOICE_VOIDED",
        reason: "wrong buyer",
        oldValues: { status: EInvoiceStatus.ISSUED },
      }),
    });
  });

  it("rejects an already void invoice without a duplicate audit", async () => {
    useTx({ invoiceStatus: EInvoiceStatus.VOID });

    await expect(
      voidInvoice(INVOICE_ID, { reason: "again" }, actor),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "INVOICE_ALREADY_VOID",
    });
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("requires a non-blank reason at the service boundary", async () => {
    useTx();

    await expect(
      voidInvoice(INVOICE_ID, { reason: "   " }, actor),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "INVOICE_VOID_REASON_REQUIRED",
    });
  });
});
