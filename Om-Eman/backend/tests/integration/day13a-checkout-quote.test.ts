import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { FIXTURE_METHOD_ID, FIXTURE_PAYMENT_DESTINATIONS, fixtureProofUrl, mockOnlineCheckoutUploads } from "../helpers/online-checkout-proof.js";
import { Prisma } from "@prisma/client";
import { prisma, isDatabaseUp } from "../helpers/db.js";
import { getCheckoutQuote } from "../../src/services/checkout-quote.service.js";
import { createGuestOrder } from "../../src/services/guest-checkout.service.js";
import type { ICheckoutQuoteInput } from "../../src/services/checkout-contracts.js";

const isDbUp = await isDatabaseUp();
const runId = String(Date.now()).slice(-9);
const governorate = `G5-${runId}`;
const city = `G5-City-${runId}`;
const couponCode = `G5SAVE10-${runId}`;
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
let productId = "";
let packageId = "";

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

const incentives = {
  configVersion: "g5-cfg-1",
  product: { enabled: true, type: "PERCENTAGE", value: 10 },
  shipping: { enabled: true, type: "FIXED_AMOUNT", value: 10 },
};

function quoteInput(
  overrides: Partial<ICheckoutQuoteInput> = {},
): ICheckoutQuoteInput {
  return {
    address: { governorate, city },
    items: [{ productPackageId: packageId, quantity: 1 }],
    paymentMethod: "ONLINE_TRANSFER",
    ...(overrides.paymentMethod !== "COD" && { onlinePaymentMethodId: FIXTURE_METHOD_ID }),
    ...overrides,
  };
}

function checkoutInput(quoteId: string | undefined, phoneSuffix: string) {
  return {
    phone: `+2010${phoneSuffix}`,
    recipientName: "G5 Test",
    address: { governorate, city, street: "Street 1" },
    items: [{ productPackageId: packageId, quantity: 1 }],
    couponCode,
    paymentMethod: "ONLINE_TRANSFER" as const,
    ...(quoteId && { onlinePaymentMethodId: FIXTURE_METHOD_ID, proofImageUrl: fixtureProofUrl(quoteId) }),
    ...(quoteId === undefined ? {} : { quoteId }),
  };
}

async function rememberOrder(orderId: string): Promise<void> {
  createdOrderIds.push(orderId);
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { customerId: true },
  });
  if (order) createdCustomerIds.push(order.customerId);
}

describe.skipIf(!isDbUp)("Day 13A G5 checkout quote (integration)", () => {
  beforeAll(async () => {
    mockOnlineCheckoutUploads();
    const existing = await prisma.systemSetting.findMany({
      where: { key: { in: settingKeys } },
      select: { key: true, value: true },
    });
    for (const row of existing) previousSettings.set(row.key, row.value);

    await setSetting("TAX_RATE", { rate: 0.14 });
    await setSetting("FREE_SHIPPING_THRESHOLD", undefined);
    await setSetting("PRODUCT_FREE_SHIPPING", undefined);
    await setSetting("ONLINE_PAYMENT_INCENTIVES", incentives);
    await setSetting("ONLINE_PAYMENT_DESTINATIONS", FIXTURE_PAYMENT_DESTINATIONS);

    const category = await prisma.category.create({
      data: { nameAr: `G5 Cat ${runId}`, slug: `g5-cat-${runId}` },
    });
    categoryId = category.id;
    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId,
        nameAr: `G5 Sub ${runId}`,
        slug: `g5-sub-${runId}`,
      },
    });
    subcategoryId = subcategory.id;

    const product = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: `G5 Product ${runId}`,
        slug: `g5-product-${runId}`,
        packages: {
          create: {
            sku: `G5-PKG-${runId}`,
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
    productId = product.id;
    packageId = product.packages[0]!.id;
    createdProductIds.push(productId);

    const carrier = await prisma.shippingCarrier.create({
      data: {
        name: `G5 Carrier ${runId}`,
        code: `G5-${runId}`,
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
        name: `G5 Coupon ${runId}`,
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
        code: couponCode,
        isActive: true,
      },
    });
    createdCouponIds.push(coupon.id);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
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

  it("returns the full G1 breakdown without internal IDs or PII", async () => {
    const quote = await getCheckoutQuote(
      quoteInput({ couponCode }),
    );

    expect(quote.quoteId.length).toBeGreaterThan(40);
    expect(Date.parse(quote.quoteExpiresAt)).toBeGreaterThan(Date.now());
    expect(quote.configVersion).toBe("g5-cfg-1");
    expect(quote.paymentMethod).toBe("ONLINE_TRANSFER");
    expect(quote.subtotal).toBe("100.0000");
    expect(quote.onlinePaymentProductDiscount).toBe("10.0000");
    expect(quote.couponDiscount).toBe("9.0000");
    expect(quote.discountTotal).toBe("19.0000");
    expect(quote.onlinePaymentShippingDiscount).toBe("10.0000");
    expect(quote.effectiveShipping).toBe("40.0000");
    expect(quote.taxableSubtotal).toBe("81.0000");
    expect(quote.taxRateSnapshot).toBe("0.140000");
    expect(quote.taxTotal).toBe("11.3400");
    expect(quote.grandTotal).toBe("132.3400");
    expect(quote.totalSavings).toBe("29.0000");
    expect(quote.appliedIncentives.map((item) => item.kind)).toEqual(
      expect.arrayContaining([
        "ONLINE_PRODUCT",
        "ONLINE_SHIPPING",
        "COUPON",
      ]),
    );

    const serialized = JSON.stringify(quote);
    expect(serialized).not.toContain(createdCouponIds[0]!);
    expect(serialized).not.toContain(createdPromotionIds[0]!);
    expect(serialized).not.toContain(governorate);
    expect(quote).not.toHaveProperty("incentiveSnapshot");
  });

  it("keeps online incentives at zero for a COD quote", async () => {
    const quote = await getCheckoutQuote(
      quoteInput({ paymentMethod: "COD" }),
    );

    expect(quote.paymentMethod).toBe("COD");
    expect(quote.onlinePaymentProductDiscount).toBe("0.0000");
    expect(quote.onlinePaymentShippingDiscount).toBe("0.0000");
    expect(quote.effectiveShipping).toBe("50.0000");
    expect(quote.grandTotal).toBe("164.0000");
    expect(quote.totalSavings).toBe("0.0000");
  });

  it("lets checkout complete with a matching quote", async () => {
    const quote = await getCheckoutQuote(
      quoteInput({ couponCode }),
    );
    const result = await createGuestOrder({
      ...checkoutInput(quote.quoteId, runId),
      couponCode,
    });
    await rememberOrder(result.orderId);

    expect(result.totals.grandTotal).toBe(quote.grandTotal);
    expect(result.totals.discountTotal).toBe("19.0000");
    expect(result.totals.shippingTotal).toBe("40.0000");
    expect(result.paymentStatus).toBe("PROOF_UPLOADED");
    const saved = await prisma.payment.findUniqueOrThrow({ where: { id: result.paymentId } });
    expect(saved).toMatchObject({ status: "PROOF_UPLOADED", proofImageUrl: fixtureProofUrl(quote.quoteId) });
    await expect(createGuestOrder(checkoutInput(quote.quoteId, runId))).rejects.toMatchObject({ code: "CHECKOUT_PROOF_USED" });
  });

  it("rejects switching the payment method after quoting", async () => {
    const quote = await getCheckoutQuote(
      quoteInput({ couponCode }),
    );

    await expect(
      createGuestOrder({
        ...checkoutInput(quote.quoteId, `${runId}1`.slice(-8)),
        paymentMethod: "COD",
        couponCode,
      }),
    ).rejects.toMatchObject({ code: "QUOTE_PAYMENT_METHOD_MISMATCH" });
  });

  it("rejects a changed cart after quoting", async () => {
    const quote = await getCheckoutQuote(
      quoteInput({ couponCode }),
    );

    await expect(
      createGuestOrder({
        ...checkoutInput(quote.quoteId, `${runId}2`.slice(-8)),
        items: [{ productPackageId: packageId, quantity: 2 }],
        couponCode,
      }),
    ).rejects.toMatchObject({ code: "QUOTE_STALE" });
  });

  it("rejects a quote after the package price changes", async () => {
    const quote = await getCheckoutQuote(
      quoteInput({ couponCode }),
    );
    await prisma.productPackage.update({
      where: { id: packageId },
      data: { sellingPrice: 120 },
    });
    try {
      await expect(
        createGuestOrder({
          ...checkoutInput(quote.quoteId, `${runId}3`.slice(-8)),
          couponCode,
        }),
      ).rejects.toMatchObject({ code: "QUOTE_STALE" });
    } finally {
      await prisma.productPackage.update({
        where: { id: packageId },
        data: { sellingPrice: 100 },
      });
    }
  });

  it("rejects a quote after the incentive config changes", async () => {
    const quote = await getCheckoutQuote(
      quoteInput({ couponCode }),
    );
    await setSetting("ONLINE_PAYMENT_INCENTIVES", {
      ...incentives,
      configVersion: "g5-cfg-2",
      product: { enabled: true, type: "PERCENTAGE", value: 20 },
    });
    try {
      await expect(
        createGuestOrder({
          ...checkoutInput(quote.quoteId, `${runId}4`.slice(-8)),
          couponCode,
        }),
      ).rejects.toMatchObject({ code: "QUOTE_STALE" });
    } finally {
      await setSetting("ONLINE_PAYMENT_INCENTIVES", incentives);
    }
  });
});
