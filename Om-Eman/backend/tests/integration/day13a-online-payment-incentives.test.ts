import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { FIXTURE_METHOD_ID, FIXTURE_PAYMENT_DESTINATIONS, fixtureProofUrl, mockOnlineCheckoutUploads } from "../helpers/online-checkout-proof.js";
import { Prisma } from "@prisma/client";
import { prisma, isDatabaseUp } from "../helpers/db.js";
import { computeCheckoutTotals } from "../../src/services/checkout-totals.service.js";
import { createGuestOrder } from "../../src/services/guest-checkout.service.js";
import { getCheckoutQuote } from "../../src/services/checkout-quote.service.js";
import type { IOnlineIncentiveItem } from "../../src/services/online-payment-incentives.service.js";

const isDbUp = await isDatabaseUp();
const runId = String(Date.now()).slice(-9);
const governorate = `G4-${runId}`;
const city = `G4-City-${runId}`;
const settingKeys = [
  "TAX_RATE",
  "FREE_SHIPPING_THRESHOLD",
  "PRODUCT_FREE_SHIPPING",
  "ONLINE_PAYMENT_INCENTIVES",
  "ONLINE_PAYMENT_DESTINATIONS",
];

const previousSettings = new Map<string, Prisma.JsonValue>();
const createdProductIds: string[] = [];
const createdCarrierIds: string[] = [];
const createdOrderIds: string[] = [];
const createdCustomerIds: string[] = [];
const createdCouponIds: string[] = [];
const createdPromotionIds: string[] = [];
let categoryId = "";
let subcategoryId = "";
let packageAId = "";
let packageBId = "";
let productAId = "";
let productBId = "";

async function setSetting(key: string, value: unknown): Promise<void> {
  if (value === undefined) {
    await prisma.systemSetting.deleteMany({ where: { key } });
    return;
  }
  await prisma.systemSetting.upsert({
    where: { key },
    create: { key, value: value as Prisma.InputJsonValue },
    update: { value: value as Prisma.InputJsonValue },
  });
}

async function setIncentives(value: unknown): Promise<void> {
  await setSetting("ONLINE_PAYMENT_INCENTIVES", value);
}

function lineItem(
  productId: string,
  productPackageId: string,
  lineTotal: number,
): IOnlineIncentiveItem {
  return {
    productId,
    productPackageId,
    categoryId,
    subcategoryId,
    lineTotal: new Prisma.Decimal(lineTotal),
  };
}

async function totals(input: {
  paymentMethod: "COD" | "ONLINE_TRANSFER";
  subtotal: number;
  items: IOnlineIncentiveItem[];
  couponCode?: string;
  now?: Date;
}) {
  return computeCheckoutTotals(prisma, {
    customerId: "g4-test-customer",
    couponCode: input.couponCode,
    subtotal: new Prisma.Decimal(input.subtotal),
    address: { governorate, city, street: "Street 1" },
    items: input.items,
    paymentMethod: input.paymentMethod,
    now: input.now,
  });
}

describe.skipIf(!isDbUp)("Day 13A G4 online payment incentives (integration)", () => {
  beforeAll(async () => {
    const existing = await prisma.systemSetting.findMany({
      where: { key: { in: settingKeys } },
      select: { key: true, value: true },
    });
    for (const row of existing) previousSettings.set(row.key, row.value);

    await setSetting("TAX_RATE", { rate: 0.14 });
    await setSetting("FREE_SHIPPING_THRESHOLD", undefined);
    await setSetting("PRODUCT_FREE_SHIPPING", undefined);
    await setSetting("ONLINE_PAYMENT_INCENTIVES", undefined);
    await setSetting("ONLINE_PAYMENT_DESTINATIONS", FIXTURE_PAYMENT_DESTINATIONS);

    const category = await prisma.category.create({
      data: { nameAr: `G4 Cat ${runId}`, slug: `g4-cat-${runId}` },
    });
    categoryId = category.id;

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId,
        nameAr: `G4 Sub ${runId}`,
        slug: `g4-sub-${runId}`,
      },
    });
    subcategoryId = subcategory.id;

    const productA = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: `G4 Product A ${runId}`,
        slug: `g4-product-a-${runId}`,
        packages: {
          create: {
            sku: `G4-A-${runId}`,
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
        nameAr: `G4 Product B ${runId}`,
        slug: `g4-product-b-${runId}`,
        packages: {
          create: {
            sku: `G4-B-${runId}`,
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
        name: `G4 Carrier ${runId}`,
        code: `G4-${runId}`,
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

    const promotion = await prisma.promotion.create({
      data: {
        name: `G4 Coupon ${runId}`,
        promotionType: "COUPON",
        discountType: "PERCENTAGE",
        value: new Prisma.Decimal(10),
        startsAt: new Date("2026-01-01T00:00:00.000Z"),
        isActive: true,
      },
    });
    createdPromotionIds.push(promotion.id);
    const coupon = await prisma.coupon.create({
      data: {
        promotionId: promotion.id,
        code: `G4SAVE10-${runId}`,
        isActive: true,
      },
    });
    createdCouponIds.push(coupon.id);
  });

  afterAll(async () => {
    await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET session_replication_role = replica");
      await tx.payment.deleteMany({
        where: { orderId: { in: createdOrderIds } },
      });
      await tx.promotionRedemption.deleteMany({
        where: { orderId: { in: createdOrderIds } },
      });
      await tx.order.deleteMany({ where: { id: { in: createdOrderIds } } });
      await tx.customer.deleteMany({
        where: { id: { in: createdCustomerIds } },
      });
      await tx.coupon.deleteMany({ where: { id: { in: createdCouponIds } } });
      await tx.promotion.deleteMany({
        where: { id: { in: createdPromotionIds } },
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

  it("COD gets no online incentives even when configured", async () => {
    await setIncentives({
      configVersion: "g4-cod",
      product: { enabled: true, type: "PERCENTAGE", value: 10 },
      shipping: { enabled: true, type: "FIXED_AMOUNT", value: 20 },
    });

    const result = await totals({
      paymentMethod: "COD",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
    });

    expect(result.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");
    expect(result.onlinePaymentShippingDiscount.toFixed(4)).toBe("0.0000");
    expect(result.shippingTotal.toFixed(4)).toBe("50.0000");
    expect(result.grandTotal.toFixed(4)).toBe("164.0000");
  });

  it("applies online product discount only for ONLINE_TRANSFER", async () => {
    await setIncentives({
      product: { enabled: true, type: "PERCENTAGE", value: 10 },
    });

    const result = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
    });

    expect(result.onlinePaymentProductDiscount.toFixed(4)).toBe("10.0000");
    expect(result.onlinePaymentShippingDiscount.toFixed(4)).toBe("0.0000");
    expect(result.taxableSubtotal.toFixed(4)).toBe("90.0000");
    expect(result.taxTotal.toFixed(4)).toBe("12.6000");
    expect(result.shippingTotal.toFixed(4)).toBe("50.0000");
    expect(result.grandTotal.toFixed(4)).toBe("152.6000");
  });

  it("applies online shipping discount only for ONLINE_TRANSFER", async () => {
    await setIncentives({
      shipping: { enabled: true, type: "FIXED_AMOUNT", value: 20 },
    });

    const result = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
    });

    expect(result.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");
    expect(result.onlinePaymentShippingDiscount.toFixed(4)).toBe("20.0000");
    expect(result.shippingTotal.toFixed(4)).toBe("30.0000");
    expect(result.taxTotal.toFixed(4)).toBe("14.0000");
    expect(result.grandTotal.toFixed(4)).toBe("144.0000");
  });

  it("applies both incentives together and keeps them independent", async () => {
    await setIncentives({
      product: { enabled: true, type: "PERCENTAGE", value: 10 },
      shipping: { enabled: true, type: "FIXED_AMOUNT", value: 20 },
    });

    const result = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
    });

    expect(result.onlinePaymentProductDiscount.toFixed(4)).toBe("10.0000");
    expect(result.onlinePaymentShippingDiscount.toFixed(4)).toBe("20.0000");
    expect(result.shippingTotal.toFixed(4)).toBe("30.0000");
    expect(result.taxTotal.toFixed(4)).toBe("12.6000");
    expect(result.grandTotal.toFixed(4)).toBe("132.6000");
  });

  it("supports disabling one incentive while the other remains active", async () => {
    await setIncentives({
      product: { enabled: false, type: "PERCENTAGE", value: 10 },
      shipping: { enabled: true, type: "FIXED_AMOUNT", value: 20 },
    });
    const shippingOnly = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
    });

    await setIncentives({
      product: { enabled: true, type: "PERCENTAGE", value: 10 },
      shipping: { enabled: false, type: "FIXED_AMOUNT", value: 20 },
    });
    const productOnly = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
    });

    expect(shippingOnly.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");
    expect(shippingOnly.onlinePaymentShippingDiscount.toFixed(4)).toBe(
      "20.0000",
    );
    expect(productOnly.onlinePaymentProductDiscount.toFixed(4)).toBe("10.0000");
    expect(productOnly.onlinePaymentShippingDiscount.toFixed(4)).toBe("0.0000");
  });

  it("recalculates cleanly when switching ONLINE_TRANSFER to COD and back", async () => {
    await setIncentives({
      product: { enabled: true, type: "PERCENTAGE", value: 10 },
      shipping: { enabled: true, type: "FIXED_AMOUNT", value: 20 },
    });
    const items = [lineItem(productAId, packageAId, 100)];
    const online = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items,
    });
    const cod = await totals({ paymentMethod: "COD", subtotal: 100, items });
    const onlineAgain = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items,
    });

    expect(online.grandTotal.toFixed(4)).toBe("132.6000");
    expect(cod.grandTotal.toFixed(4)).toBe("164.0000");
    expect(cod.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");
    expect(cod.onlinePaymentShippingDiscount.toFixed(4)).toBe("0.0000");
    expect(onlineAgain.grandTotal.toFixed(4)).toBe(
      online.grandTotal.toFixed(4),
    );
  });

  it("applies coupon after online product discount without inventing stacking", async () => {
    await setIncentives({
      product: { enabled: true, type: "PERCENTAGE", value: 10 },
    });

    const result = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
      couponCode: `G4SAVE10-${runId}`,
    });

    expect(result.onlinePaymentProductDiscount.toFixed(4)).toBe("10.0000");
    expect(result.couponDiscount.toFixed(4)).toBe("9.0000");
    expect(result.discountTotal.toFixed(4)).toBe("19.0000");
    expect(result.taxableSubtotal.toFixed(4)).toBe("81.0000");
    expect(result.taxTotal.toFixed(4)).toBe("11.3400");
    expect(result.grandTotal.toFixed(4)).toBe("142.3400");
  });

  it("treats expired, missing, invalid and min-order-failing incentives as zero", async () => {
    await setIncentives({
      product: {
        enabled: true,
        type: "PERCENTAGE",
        value: 10,
        endsAt: "2026-12-09T11:59:59.000Z",
      },
      shipping: {
        enabled: true,
        type: "FIXED_AMOUNT",
        value: 20,
        minOrderSubtotal: 999,
      },
    });
    const expired = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
      now: new Date("2026-12-09T12:00:00.000Z"),
    });

    await setIncentives(undefined);
    const missing = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
    });

    await setIncentives({
      product: { enabled: true, type: "PERCENTAGE", value: 999 },
    });
    const invalid = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 100,
      items: [lineItem(productAId, packageAId, 100)],
    });

    expect(expired.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");
    expect(expired.onlinePaymentShippingDiscount.toFixed(4)).toBe("0.0000");
    expect(missing.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");
    expect(missing.onlinePaymentShippingDiscount.toFixed(4)).toBe("0.0000");
    expect(invalid.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");
    expect(invalid.onlineProductApplication.reasonCode).toBe("INVALID_CONFIG");
  });

  it("respects mixed eligible carts and product scope", async () => {
    await setIncentives({
      product: {
        enabled: true,
        type: "PERCENTAGE",
        value: 10,
        productIds: [productAId],
      },
      shipping: {
        enabled: true,
        type: "FIXED_AMOUNT",
        value: 20,
        productIds: [productAId],
      },
    });

    const result = await totals({
      paymentMethod: "ONLINE_TRANSFER",
      subtotal: 200,
      items: [
        lineItem(productAId, packageAId, 100),
        lineItem(productBId, packageBId, 100),
      ],
    });

    expect(result.onlinePaymentProductDiscount.toFixed(4)).toBe("10.0000");
    expect(result.onlinePaymentShippingDiscount.toFixed(4)).toBe("0.0000");
    expect(result.onlineShippingApplication.reasonCode).toBe(
      "NOT_ALL_ITEMS_ELIGIBLE",
    );
  });

  it("persists G4 split and incentive snapshot on a real guest checkout", async () => {
    await setIncentives({
      configVersion: "g4-snapshot",
      product: { enabled: true, type: "PERCENTAGE", value: 10 },
      shipping: { enabled: true, type: "FIXED_AMOUNT", value: 20 },
    });

    mockOnlineCheckoutUploads();
    const payload = {
      phone: `02${runId}`,
      recipientName: "G4 Guest",
      address: { governorate, city, street: "Street 1" },
      items: [{ productPackageId: packageAId, quantity: 1 }],
      paymentMethod: "ONLINE_TRANSFER" as const,
      onlinePaymentMethodId: FIXTURE_METHOD_ID,
    };
    const result = await (async () => {
      try {
        const quote = await getCheckoutQuote(payload);
        return await createGuestOrder({ ...payload, quoteId: quote.quoteId, proofImageUrl: fixtureProofUrl(quote.quoteId) });
      } finally {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
      }
    })();

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: result.orderId },
      select: {
        customerId: true,
        originalShippingTotal: true,
        couponDiscount: true,
        onlinePaymentProductDiscount: true,
        onlinePaymentShippingDiscount: true,
        freeShippingDiscount: true,
        taxableSubtotal: true,
        totalSavings: true,
        pricingConfigVersion: true,
        pricingSnapshotAt: true,
        incentiveSnapshot: true,
        grandTotal: true,
      },
    });
    createdOrderIds.push(result.orderId);
    createdCustomerIds.push(order.customerId);

    expect(result.totals.grandTotal).toBe("132.6000");
    expect(order.originalShippingTotal.toFixed(4)).toBe("50.0000");
    expect(order.onlinePaymentProductDiscount.toFixed(4)).toBe("10.0000");
    expect(order.onlinePaymentShippingDiscount.toFixed(4)).toBe("20.0000");
    expect(order.couponDiscount.toFixed(4)).toBe("0.0000");
    expect(order.freeShippingDiscount.toFixed(4)).toBe("0.0000");
    expect(order.totalSavings.toFixed(4)).toBe("30.0000");
    expect(order.pricingConfigVersion).toBe("g4-snapshot");
    expect(order.pricingSnapshotAt).not.toBeNull();
    expect(
      (order.incentiveSnapshot as { paymentMethod?: string } | null)
        ?.paymentMethod,
    ).toBe("ONLINE_TRANSFER");
    expect(
      (
        order.incentiveSnapshot as {
          onlineProduct?: { reasonCode?: string };
        } | null
      )?.onlineProduct?.reasonCode,
    ).toBe("APPLIED");
    expect(
      (
        order.incentiveSnapshot as {
          onlineShipping?: { reasonCode?: string };
        } | null
      )?.onlineShipping?.reasonCode,
    ).toBe("APPLIED");
  });
});
