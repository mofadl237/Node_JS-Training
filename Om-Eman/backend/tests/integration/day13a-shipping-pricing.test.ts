import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import { prisma, isDatabaseUp } from "../helpers/db.js";
import { computeCheckoutTotals } from "../../src/services/checkout-totals.service.js";
import { createGuestOrder } from "../../src/services/guest-checkout.service.js";
import type { IOnlineIncentiveItem } from "../../src/services/online-payment-incentives.service.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`.slice(-9);
const governorate = `G3-${runId}`;
const city = `G3-City-${runId}`;
const settingKeys = [
  "TAX_RATE",
  "FREE_SHIPPING_THRESHOLD",
  "PRODUCT_FREE_SHIPPING",
  "ONLINE_PAYMENT_INCENTIVES",
];

const previousSettings = new Map<string, Prisma.JsonValue>();
const createdProductIds: string[] = [];
const createdCarrierIds: string[] = [];
const createdOrderIds: string[] = [];
const createdCustomerIds: string[] = [];
let categoryId = "";
let subcategoryId = "";
let packageAId = "";
let packageBId = "";
let productAId = "";
let productBId = "";

async function setShippingSettings(
  threshold: unknown,
  productFreeShipping: unknown,
): Promise<void> {
  if (threshold === undefined) {
    await prisma.systemSetting.deleteMany({
      where: { key: "FREE_SHIPPING_THRESHOLD" },
    });
  } else {
    await prisma.systemSetting.upsert({
      where: { key: "FREE_SHIPPING_THRESHOLD" },
      create: { key: "FREE_SHIPPING_THRESHOLD", value: threshold as Prisma.InputJsonValue },
      update: { value: threshold as Prisma.InputJsonValue },
    });
  }

  if (productFreeShipping === undefined) {
    await prisma.systemSetting.deleteMany({
      where: { key: "PRODUCT_FREE_SHIPPING" },
    });
  } else {
    await prisma.systemSetting.upsert({
      where: { key: "PRODUCT_FREE_SHIPPING" },
      create: { key: "PRODUCT_FREE_SHIPPING", value: productFreeShipping as Prisma.InputJsonValue },
      update: { value: productFreeShipping as Prisma.InputJsonValue },
    });
  }
}

function item(
  productId: string,
  productPackageId: string,
): IOnlineIncentiveItem {
  return {
    productId,
    productPackageId,
    categoryId,
    subcategoryId,
    lineTotal: new Prisma.Decimal(100),
  };
}

describe.skipIf(!isDbUp)("Day 13A G3 shipping pricing (integration)", () => {
  beforeAll(async () => {
    const existing = await prisma.systemSetting.findMany({
      where: { key: { in: settingKeys } },
      select: { key: true, value: true },
    });
    for (const row of existing) previousSettings.set(row.key, row.value);
    await prisma.systemSetting.deleteMany({
      where: { key: "ONLINE_PAYMENT_INCENTIVES" },
    });

    await prisma.systemSetting.upsert({
      where: { key: "TAX_RATE" },
      create: { key: "TAX_RATE", value: { rate: 0 } },
      update: { value: { rate: 0 } },
    });

    const category = await prisma.category.create({
      data: {
        nameAr: `G3 Cat ${runId}`,
        slug: `g3-cat-${runId}`,
      },
    });
    categoryId = category.id;

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId,
        nameAr: `G3 Sub ${runId}`,
        slug: `g3-sub-${runId}`,
      },
    });
    subcategoryId = subcategory.id;

    const productA = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: `G3 Product A ${runId}`,
        slug: `g3-product-a-${runId}`,
        packages: {
          create: {
            sku: `G3-A-${runId}`,
            sizeValue: 1,
            sizeUnit: "PIECE",
            sellingPrice: 100,
            isActive: true,
            isPublished: true,
          },
        },
      },
      include: { packages: true },
    });
    productAId = productA.id;
    packageAId = productA.packages[0]!.id;
    createdProductIds.push(productAId);

    const productB = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: `G3 Product B ${runId}`,
        slug: `g3-product-b-${runId}`,
        packages: {
          create: {
            sku: `G3-B-${runId}`,
            sizeValue: 1,
            sizeUnit: "PIECE",
            sellingPrice: 100,
            isActive: true,
            isPublished: true,
          },
        },
      },
      include: { packages: true },
    });
    productBId = productB.id;
    packageBId = productB.packages[0]!.id;
    createdProductIds.push(productBId);

    const carrier = await prisma.shippingCarrier.create({
      data: {
        name: `G3 Carrier ${runId}`,
        code: `G3-${runId}`,
        isActive: true,
        tariffs: {
          create: {
            governorate,
            city,
            baseCost: new Prisma.Decimal(50),
            etaMinDays: 2,
            etaMaxDays: 4,
            isActive: true,
          },
        },
      },
    });
    createdCarrierIds.push(carrier.id);
  });

  afterAll(async () => {
    await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET session_replication_role = replica");
      await tx.payment.deleteMany({
        where: { orderId: { in: createdOrderIds } },
      });
      await tx.order.deleteMany({ where: { id: { in: createdOrderIds } } });
      await tx.customer.deleteMany({
        where: { id: { in: createdCustomerIds } },
      });
      await tx.productPackage.deleteMany({
        where: { productId: { in: createdProductIds } },
      });
      await tx.product.deleteMany({ where: { id: { in: createdProductIds } } });
      await tx.shippingCarrier.deleteMany({
        where: { id: { in: createdCarrierIds } },
      });
      if (subcategoryId) {
        await tx.subcategory.deleteMany({ where: { id: subcategoryId } });
      }
      if (categoryId) {
        await tx.category.deleteMany({ where: { id: categoryId } });
      }

      for (const key of settingKeys) {
        const previous = previousSettings.get(key);
        if (previous === undefined) {
          await tx.systemSetting.deleteMany({ where: { key } });
        } else {
          await tx.systemSetting.upsert({
            where: { key },
            create: { key, value: previous },
            update: { value: previous },
          });
        }
      }
      await tx.$executeRawUnsafe("SET session_replication_role = DEFAULT");
    });
  });

  it("keeps original shipping below the threshold", async () => {
    await setShippingSettings({ amount: 250 }, undefined);

    const totals = await computeCheckoutTotals(prisma, {
      customerId: "g3-test-customer",
      subtotal: new Prisma.Decimal(200),
      address: { governorate, city, street: "Street 1" },
      items: [item(productAId, packageAId)],
      paymentMethod: "COD",
    });

    expect(totals.originalShipping.toFixed(4)).toBe("50.0000");
    expect(totals.freeShippingApplied).toBe(false);
    expect(totals.shippingTotal.toFixed(4)).toBe("50.0000");
    expect(totals.grandTotal.toFixed(4)).toBe("250.0000");
  });

  it("does not use inactive tariffs as a free-shipping fallback", async () => {
    await setShippingSettings(undefined, undefined);
    const tariff = await prisma.shippingTariff.findFirstOrThrow({
      where: { carrierId: createdCarrierIds[0] },
      select: { id: true },
    });
    await prisma.shippingTariff.update({
      where: { id: tariff.id },
      data: { isActive: false },
    });

    try {
      await expect(
        computeCheckoutTotals(prisma, {
          customerId: "g3-test-customer",
          subtotal: new Prisma.Decimal(200),
          address: { governorate, city, street: "Street 1" },
          items: [item(productAId, packageAId)],
          paymentMethod: "COD",
        }),
      ).rejects.toMatchObject({ code: "SHIPPING_AREA_NOT_CONFIGURED" });
    } finally {
      await prisma.shippingTariff.update({
        where: { id: tariff.id },
        data: { isActive: true },
      });
    }
  });

  it("waives shipping exactly at the threshold and stores the split basis", async () => {
    await setShippingSettings({ amount: 250 }, undefined);

    const totals = await computeCheckoutTotals(prisma, {
      customerId: "g3-test-customer",
      subtotal: new Prisma.Decimal(250),
      address: { governorate, city, street: "Street 1" },
      items: [item(productAId, packageAId)],
      paymentMethod: "COD",
    });

    expect(totals.freeShippingApplied).toBe(true);
    expect(totals.freeShippingReason).toBe("THRESHOLD");
    expect(totals.originalShipping.toFixed(4)).toBe("50.0000");
    expect(totals.freeShippingDiscount.toFixed(4)).toBe("50.0000");
    expect(totals.shippingTotal.toFixed(4)).toBe("0.0000");
    expect(totals.taxableSubtotal.toFixed(4)).toBe("250.0000");
    expect(totals.totalSavings.toFixed(4)).toBe("50.0000");
    expect(totals.grandTotal.toFixed(4)).toBe("250.0000");
  });

  it("waives shipping when every item is product-free-shipping eligible", async () => {
    await setShippingSettings(undefined, {
      enabled: true,
      productIds: [productAId],
    });

    const totals = await computeCheckoutTotals(prisma, {
      customerId: "g3-test-customer",
      subtotal: new Prisma.Decimal(100),
      address: { governorate, city, street: "Street 1" },
      items: [item(productAId, packageAId)],
      paymentMethod: "COD",
    });

    expect(totals.freeShippingApplied).toBe(true);
    expect(totals.freeShippingReason).toBe("PRODUCT_ALL_ELIGIBLE");
    expect(totals.shippingTotal.toFixed(4)).toBe("0.0000");
  });

  it("does not waive shipping for a mixed eligible/ineligible cart", async () => {
    await setShippingSettings(undefined, {
      enabled: true,
      productIds: [productAId],
    });

    const totals = await computeCheckoutTotals(prisma, {
      customerId: "g3-test-customer",
      subtotal: new Prisma.Decimal(200),
      address: { governorate, city, street: "Street 1" },
      items: [
        item(productAId, packageAId),
        item(productBId, packageBId),
      ],
      paymentMethod: "COD",
    });

    expect(totals.freeShippingApplied).toBe(false);
    expect(totals.shippingTotal.toFixed(4)).toBe("50.0000");
  });

  it("persists the free-shipping split on a real guest checkout", async () => {
    await setShippingSettings({ amount: 250 }, undefined);

    const result = await createGuestOrder({
      phone: `01${runId}`,
      recipientName: "G3 Guest",
      address: { governorate, city, street: "Street 1" },
      items: [{ productPackageId: packageAId, quantity: 3 }],
      paymentMethod: "COD",
    });

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: result.orderId },
      select: {
        customerId: true,
        originalShippingTotal: true,
        freeShippingDiscount: true,
        shippingTotal: true,
        taxableSubtotal: true,
        totalSavings: true,
        grandTotal: true,
      },
    });
    createdOrderIds.push(result.orderId);
    createdCustomerIds.push(order.customerId);

    expect(result.totals.shippingTotal).toBe("0.0000");
    expect(order.originalShippingTotal.toFixed(4)).toBe("50.0000");
    expect(order.freeShippingDiscount.toFixed(4)).toBe("50.0000");
    expect(order.shippingTotal.toFixed(4)).toBe("0.0000");
    expect(order.taxableSubtotal.toFixed(4)).toBe("300.0000");
    expect(order.totalSavings.toFixed(4)).toBe("50.0000");
    expect(order.grandTotal.toFixed(4)).toBe("300.0000");
  });
});
