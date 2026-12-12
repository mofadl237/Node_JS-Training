import {
  EEmployeeRole,
  EInvoiceStatus,
  EOrderStatus,
  EPaymentMethod,
  EPaymentStatus,
  EProductStatus,
  EProductType,
  EShipmentStatus,
  Prisma,
} from "@prisma/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isDatabaseUp, prisma } from "../helpers/db.js";
import { AdminViewsService } from "../../src/modules/adminViews/service.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`;

let customerId = "";
let categoryId = "";
let subcategoryId = "";
let productId = "";
let orderId = "";

const service = new AdminViewsService();

describe.skipIf(!isDbUp)("G5 aggregate reads (integration)", () => {
  beforeAll(async () => {
    const customer = await prisma.customer.create({
      data: {
        phone: `zz-g5-${runId}`,
        firstName: "Eman",
        lastName: "Ali",
        email: `zz-g5-${runId}@example.test`,
        isGuest: false,
      },
    });
    customerId = customer.id;

    const category = await prisma.category.create({
      data: {
        nameAr: `ZZ G5 Category ${runId}`,
        slug: `zz-g5-category-${runId}`,
      },
    });
    categoryId = category.id;

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId: category.id,
        nameAr: `ZZ G5 Subcategory ${runId}`,
        slug: `zz-g5-subcategory-${runId}`,
      },
    });
    subcategoryId = subcategory.id;

    const product = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategory.id,
        nameAr: `ZZ G5 Product ${runId}`,
        nameEn: "ZZ G5 Product",
        slug: `zz-g5-product-${runId}`,
        productType: EProductType.FINISHED,
        status: EProductStatus.ACTIVE,
        brand: "ZZ",
        images: {
          create: [
            {
              url: "https://cdn.example.test/g5-secondary.jpg",
              sortOrder: 0,
              isPrimary: false,
            },
            {
              url: "https://cdn.example.test/g5-primary.jpg",
              sortOrder: 5,
              isPrimary: true,
            },
          ],
        },
        packages: {
          create: [
            {
              sku: `ZZ-G5-SKU-A-${runId}`,
              sizeValue: new Prisma.Decimal("100"),
              sizeUnit: "G",
              sellingPrice: new Prisma.Decimal("30.0000"),
            },
            {
              sku: `ZZ-G5-SKU-B-${runId}`,
              sizeValue: new Prisma.Decimal("200"),
              sizeUnit: "G",
              sellingPrice: new Prisma.Decimal("20.0000"),
            },
          ],
        },
      },
    });
    productId = product.id;

    const order = await prisma.order.create({
      data: {
        orderNumber: `ZZ-G5-ORDER-${runId}`,
        trackingToken: `zz-g5-token-${runId}`,
        customerId,
        status: EOrderStatus.PREPARING,
        paymentStatus: EPaymentStatus.CONFIRMED,
        subtotal: new Prisma.Decimal("100.0000"),
        discountTotal: new Prisma.Decimal("0.0000"),
        shippingTotal: new Prisma.Decimal("20.0000"),
        taxTotal: new Prisma.Decimal("14.0000"),
        grandTotal: new Prisma.Decimal("134.0000"),
        items: {
          create: [
            {
              productId,
              productNameArSnapshot: "منتج G5",
              productNameEnSnapshot: "G5 Product",
              packageNameArSnapshot: "باكدج",
              skuSnapshot: `ZZ-G5-SKU-A-${runId}`,
              quantity: new Prisma.Decimal("2.0000"),
              unitPrice: new Prisma.Decimal("50.0000"),
              discountAmount: new Prisma.Decimal("0.0000"),
              taxRateSnapshot: new Prisma.Decimal("0.140000"),
              taxAmount: new Prisma.Decimal("14.0000"),
              lineTotal: new Prisma.Decimal("100.0000"),
            },
          ],
        },
        addressSnapshot: {
          create: {
            recipientName: "Eman Ali",
            phone: "01111111111",
            governorate: "Cairo",
            city: "Nasr City",
            street: "Street 1",
          },
        },
        payments: {
          create: [
            {
              method: EPaymentMethod.ONLINE_TRANSFER,
              status: EPaymentStatus.CONFIRMED,
              amount: new Prisma.Decimal("134.0000"),
              proofImageUrl: "https://cdn.example.test/proof.jpg",
              proofUploadedAt: new Date("2026-01-01T01:00:00.000Z"),
              confirmedAt: new Date("2026-01-01T02:00:00.000Z"),
              transactionReference: "ZZ-G5-TX",
            },
          ],
        },
        shipments: {
          create: [
            {
              shipmentNumber: `ZZ-G5-SHP-${runId}`,
              carrierId: (
                await prisma.shippingCarrier.create({
                  data: {
                    name: `ZZ G5 Carrier ${runId}`,
                    code: `ZZ-G5-CARRIER-${runId}`,
                  },
                })
              ).id,
              status: EShipmentStatus.PENDING,
              expectedCost: new Prisma.Decimal("50.0000"),
              codAmount: null,
            },
          ],
        },
        invoices: {
          create: [
            {
              invoiceNumber: `ZZ-G5-INV-${runId}`,
              status: EInvoiceStatus.ISSUED,
              sellerName: "Om Eman",
              customerName: "Eman Ali",
              customerPhone: "01111111111",
              subtotal: new Prisma.Decimal("100.0000"),
              discountTotal: new Prisma.Decimal("0.0000"),
              shippingTotal: new Prisma.Decimal("20.0000"),
              taxTotal: new Prisma.Decimal("14.0000"),
              grandTotal: new Prisma.Decimal("134.0000"),
              lines: {
                create: [
                  {
                    descriptionAr: "منتج G5",
                    sku: `ZZ-G5-SKU-A-${runId}`,
                    quantity: new Prisma.Decimal("2.0000"),
                    unitPrice: new Prisma.Decimal("50.0000"),
                    discountAmount: new Prisma.Decimal("0.0000"),
                    taxAmount: new Prisma.Decimal("14.0000"),
                    lineTotal: new Prisma.Decimal("100.0000"),
                  },
                ],
              },
            },
          ],
        },
      },
    });
    orderId = order.id;

    await prisma.orderStatusHistory.createMany({
      data: [
        {
          orderId,
          fromStatus: EOrderStatus.CONFIRMED,
          toStatus: EOrderStatus.PREPARING,
          notes: "second",
          createdAt: new Date("2026-01-01T03:00:00.000Z"),
        },
        {
          orderId,
          fromStatus: EOrderStatus.RECEIVED,
          toStatus: EOrderStatus.CONFIRMED,
          notes: "first",
          createdAt: new Date("2026-01-01T02:00:00.000Z"),
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.$transaction(
      async (tx) => {
        await tx.$executeRawUnsafe("SET session_replication_role = replica");
        if (orderId) {
          await tx.invoiceLine.deleteMany({
            where: { invoice: { orderId } },
          });
          await tx.invoice.deleteMany({ where: { orderId } });
          await tx.shipment.deleteMany({ where: { orderId } });
          await tx.payment.deleteMany({ where: { orderId } });
          await tx.orderItem.deleteMany({ where: { orderId } });
          await tx.orderAddressSnapshot.deleteMany({ where: { orderId } });
          await tx.orderStatusHistory.deleteMany({ where: { orderId } });
          await tx.order.deleteMany({ where: { id: orderId } });
        }
        if (productId) {
          await tx.productImage.deleteMany({ where: { productId } });
          await tx.productPackage.deleteMany({ where: { productId } });
          await tx.product.deleteMany({ where: { id: productId } });
        }
        if (subcategoryId) {
          await tx.subcategory.deleteMany({ where: { id: subcategoryId } });
        }
        if (categoryId) {
          await tx.category.deleteMany({ where: { id: categoryId } });
        }
        if (customerId) {
          await tx.customer.deleteMany({ where: { id: customerId } });
        }
        await tx.shippingCarrier.deleteMany({
          where: { code: `ZZ-G5-CARRIER-${runId}` },
        });
        await tx.$executeRawUnsafe("SET session_replication_role = DEFAULT");
      },
      { timeout: 30_000, maxWait: 30_000 },
    );
  });

  it("returns the order aggregate, ordered history and G2 next statuses", async () => {
    const data = await service.getOrder(orderId, EEmployeeRole.OWNER);

    expect(data.order.id).toBe(orderId);
    expect(data.order.status).toBe(EOrderStatus.PREPARING);
    expect(data.customer.id).toBe(customerId);
    expect(data.items).toHaveLength(1);
    expect(data.address?.recipientName).toBe("Eman Ali");
    expect(data.payments).toHaveLength(1);
    expect(data.payments[0]?.amount).toBe("134");
    expect(data.shipments).toHaveLength(1);
    expect(data.invoice?.lines).toHaveLength(1);
    expect(data.statusHistory.map((row) => row.toStatus)).toEqual([
      EOrderStatus.CONFIRMED,
      EOrderStatus.PREPARING,
    ]);
    expect(data.allowedNextStatuses).toEqual([
      EOrderStatus.SHIPPED,
      EOrderStatus.CANCELED,
    ]);
    expect(data.order).not.toHaveProperty("trackingToken");
    expect(data.order).not.toHaveProperty("clientIp");
  });

  it("hides payment review data from STAFF without changing the contract", async () => {
    const data = await service.getOrder(orderId, EEmployeeRole.STAFF);

    expect(data.payments).toEqual([]);
    expect(data.order.id).toBe(orderId);
    expect(data.shipments).toHaveLength(1);
  });

  it("returns 404 for a missing order", async () => {
    await expect(
      service.getOrder(`missing-${runId}`, EEmployeeRole.OWNER),
    ).rejects.toMatchObject({ statusCode: 404, code: "ORDER_NOT_FOUND" });
  });

  it("returns rich product rows with primary image and package aggregates", async () => {
    const result = await service.listProducts({
      q: `zz-g5-product-${runId}`,
      status: EProductStatus.ACTIVE,
      page: 1,
      limit: 20,
      sortBy: "createdAt",
      sortOrder: "desc",
    });

    expect(result.meta.total).toBe(1);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      id: productId,
      status: EProductStatus.ACTIVE,
      primaryImage: {
        url: "https://cdn.example.test/g5-primary.jpg",
      },
      minPackagePrice: "20",
      packageCount: 2,
      subcategory: {
        id: subcategoryId,
      },
    });
  });

  it("lists admin order rows with filters and no internal leaks", async () => {
    const result = await service.listOrders({
      q: `ZZ-G5-ORDER-${runId}`,
      status: "PREPARING",
      paymentStatus: "CONFIRMED",
      page: 1,
      limit: 20,
    });

    expect(result.meta.total).toBe(1);
    expect(result.items).toHaveLength(1);
    const row = result.items[0];
    expect(row).toMatchObject({
      id: orderId,
      orderNumber: `ZZ-G5-ORDER-${runId}`,
      status: EOrderStatus.PREPARING,
      paymentStatus: EPaymentStatus.CONFIRMED,
      grandTotal: "134",
      customer: {
        firstName: "Eman",
        lastName: "Ali",
        phone: `zz-g5-${runId}`,
        isGuest: false,
      },
      paymentMethod: EPaymentMethod.ONLINE_TRANSFER,
      itemsCount: 1,
      activeShipmentStatus: EShipmentStatus.PENDING,
    });
    expect(row).not.toHaveProperty("trackingToken");
    expect(row).not.toHaveProperty("internalNotes");
    expect(row).not.toHaveProperty("clientIp");
  });
});
