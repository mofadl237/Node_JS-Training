import { readFileSync } from "node:fs";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  checkoutQuoteResponseSchema,
  checkoutQuoteSchema,
  guestCheckoutSchema,
} from "../../src/modules/store/checkout/validation.js";
import type {
  ICheckoutQuoteResult,
  TCheckoutPaymentMethod,
} from "../../src/services/checkout-contracts.js";
import type { IPreparedItem } from "../../src/services/checkout-items.service.js";
import type {
  ICheckoutTotalsResult,
} from "../../src/services/checkout-totals.service.js";
import {
  buildCheckoutQuoteInputHash,
  buildCheckoutQuoteResultHash,
  resolveCheckoutQuoteExpiry,
} from "../../src/services/checkout-quote-hash.service.js";
import {
  assertCheckoutQuoteMatches,
  validateCheckoutQuotePreflight,
} from "../../src/services/checkout-quote.service.js";
import {
  createCheckoutQuoteToken,
  verifyCheckoutQuoteToken,
} from "../../src/services/checkout-quote-token.service.js";
import type { IOnlineIncentiveApplication } from "../../src/services/online-payment-incentives.service.js";

const now = new Date("2026-12-10T10:00:00.000Z");
const later = new Date("2026-12-10T10:00:30.000Z");
const address = {
  governorate: "Cairo",
  city: "Nasr City",
  street: "Street 1",
};

function money(value: string | number): Prisma.Decimal {
  return new Prisma.Decimal(value);
}

function application(
  kind: IOnlineIncentiveApplication["kind"],
): IOnlineIncentiveApplication {
  return {
    kind,
    applied: false,
    reasonCode: "PAYMENT_METHOD_COD",
    discountType: null,
    configuredValue: null,
    minOrderSubtotal: null,
    maxDiscountAmount: null,
    startsAt: null,
    endsAt: null,
    appliedAmount: money(0),
    eligibleSubtotal: null,
  };
}

function totals(): ICheckoutTotalsResult {
  return {
    netSalesByItem: [money(200)],
    subtotal: money(200),
    eligibleProductSubtotal: money(200),
    onlinePaymentProductDiscount: money(0),
    couponDiscount: money(0),
    discountTotal: money(0),
    originalShipping: money(50),
    onlinePaymentShippingDiscount: money(0),
    freeShippingDiscount: money(0),
    shippingDiscountTotal: money(0),
    effectiveShipping: money(50),
    shippingTotal: money(50),
    freeShippingApplied: false,
    freeShippingReason: null,
    taxableSubtotal: money(200),
    taxRateSnapshot: "0.140000",
    taxTotal: money(28),
    grandTotal: money(278),
    totalSavings: money(0),
    pricingConfigVersion: "cfg-1",
    shippingPricingFingerprint: "shipping-cfg-1",
    pricingSnapshotAt: now,
    incentiveSnapshot: {},
    coupon: null,
    onlineProductApplication: application("ONLINE_PRODUCT"),
    onlineShippingApplication: application("ONLINE_SHIPPING"),
  };
}

function item(overrides: Partial<IPreparedItem> = {}): IPreparedItem {
  return {
    productPackageId: "pkg-1",
    productId: "product-1",
    categoryId: "cat-1",
    subcategoryId: "sub-1",
    productNameArSnapshot: "Product",
    productNameEnSnapshot: null,
    packageNameArSnapshot: null,
    packageNameEnSnapshot: null,
    skuSnapshot: "SKU-1",
    quantity: money(1),
    unitPrice: money(200),
    unitCostSnapshot: money(120),
    listPriceSnapshot: money(230),
    lineTotal: money(200),
    bundleSnapshot: null,
    ...overrides,
  };
}

function quote(
  paymentMethod: TCheckoutPaymentMethod = "ONLINE_TRANSFER",
): ICheckoutQuoteResult {
  return {
    quoteId: "q".repeat(80),
    quoteExpiresAt: now.toISOString(),
    currency: "EGP",
    paymentMethod,
    configVersion: "cfg-1",
    subtotal: "200.0000",
    eligibleProductSubtotal: "200.0000",
    onlinePaymentProductDiscount: "0.0000",
    couponDiscount: "0.0000",
    discountTotal: "0.0000",
    originalShipping: "50.0000",
    onlinePaymentShippingDiscount: "0.0000",
    freeShippingDiscount: "0.0000",
    shippingDiscountTotal: "0.0000",
    effectiveShipping: "50.0000",
    freeShippingApplied: false,
    freeShippingReason: null,
    taxableSubtotal: "200.0000",
    taxRateSnapshot: "0.140000",
    taxTotal: "28.0000",
    grandTotal: "278.0000",
    totalSavings: "0.0000",
    appliedIncentives: [
      {
        kind: "ONLINE_PRODUCT",
        applied: false,
        reasonCode: "PAYMENT_METHOD_COD",
        discountType: null,
        configuredValue: null,
        appliedAmount: "0.0000",
      },
    ],
  };
}

describe("G5 checkout quote schemas", () => {
  it("accepts the quote payload and rejects unknown fields", () => {
    const valid = {
      address: { governorate: "Cairo", city: "Nasr City" },
      items: [{ productPackageId: "pkg-1", quantity: 1 }],
      couponCode: "SAVE10",
      paymentMethod: "ONLINE_TRANSFER",
    };
    expect(checkoutQuoteSchema.safeParse(valid).success).toBe(true);
    expect(
      checkoutQuoteSchema.safeParse({ ...valid, unexpected: true }).success,
    ).toBe(false);
    expect(
      checkoutQuoteSchema.safeParse({
        ...valid,
        items: [{ ...valid.items[0], unexpected: true }],
      }).success,
    ).toBe(false);
    expect(
      checkoutQuoteSchema.safeParse({
        ...valid,
        address: { ...valid.address, street: "Street 1" },
      }).success,
    ).toBe(false);
  });

  it("accepts an optional quoteId on checkout", () => {
    const valid = {
      phone: "+201000000000",
      recipientName: "Test User",
      address,
      items: [{ productPackageId: "pkg-1", quantity: 1 }],
      paymentMethod: "COD",
      quoteId: "q".repeat(80),
    };
    expect(guestCheckoutSchema.safeParse(valid).success).toBe(true);
    expect(
      guestCheckoutSchema.safeParse({ ...valid, quoteId: "short" }).success,
    ).toBe(false);
  });

  it("validates the public response strictly", () => {
    expect(checkoutQuoteResponseSchema.safeParse(quote()).success).toBe(true);
    expect(
      checkoutQuoteResponseSchema.safeParse({ ...quote(), extra: "no" })
        .success,
    ).toBe(false);
    expect(
      checkoutQuoteResponseSchema.safeParse({
        ...quote(),
        quoteExpiresAt: "not-a-date",
      }).success,
    ).toBe(false);
  });
});

describe("G5 quote routing and documentation", () => {
  const root = process.cwd();
  const read = (relativePath: string): string =>
    readFileSync(path.join(root, relativePath), "utf8");

  it("mounts the public quote route with rate limiting and optional auth", () => {
    const routes = read("src/modules/store/checkout/routes.ts");
    expect(routes).toContain('"/checkout/quote"');
    expect(routes).toContain("quoteLimiter");
    expect(routes).toContain("optionalCustomer");
    expect(routes).toContain("checkoutQuoteSchema");
    expect(routes).toContain("controller.quote");
  });

  it("documents the quote path and schemas in Swagger", () => {
    const swagger = read("src/config/swagger-store.ts");
    expect(swagger).toContain('"/store/checkout/quote"');
    expect(swagger).toContain('"checkoutQuote"');
    expect(swagger).toContain("CheckoutQuoteInput");
    expect(swagger).toContain("CheckoutQuoteResult");
    expect(swagger).toContain("AppliedCheckoutIncentive");
  });
});

describe("G5 signed quote token and staleness", () => {
  it("round-trips the token and binds the payment method", () => {
    const inputHash = buildCheckoutQuoteInputHash({
      paymentMethod: "ONLINE_TRANSFER",
      couponCode: undefined,
      address,
      items: [item()],
    });
    const resultHash = buildCheckoutQuoteResultHash(totals());
    const token = createCheckoutQuoteToken({
      paymentMethod: "ONLINE_TRANSFER",
      inputHash,
      resultHash,
      expiresAt: new Date(now.getTime() + 60_000),
      now,
    });

    const payload = verifyCheckoutQuoteToken(token, later);
    expect(payload.pm).toBe("ONLINE_TRANSFER");
    expect(payload.ih).toBe(inputHash);
    expect(payload.rh).toBe(resultHash);

    expect(() =>
      validateCheckoutQuotePreflight(token, "COD", later),
    ).toThrowError(/payment method/i);
  });

  it("rejects tampered and expired tokens", () => {
    const token = createCheckoutQuoteToken({
      paymentMethod: "ONLINE_TRANSFER",
      inputHash: buildCheckoutQuoteInputHash({
        paymentMethod: "ONLINE_TRANSFER",
        address,
        items: [item()],
      }),
      resultHash: buildCheckoutQuoteResultHash(totals()),
      expiresAt: new Date(now.getTime() + 60_000),
      now,
    });

    expect(() =>
      verifyCheckoutQuoteToken(`${token.slice(0, -1)}x`, later),
    ).toThrowError(/invalid/i);
    expect(() =>
      verifyCheckoutQuoteToken(token, new Date(now.getTime() + 61_000)),
    ).toThrowError(/expired/i);
  });

  it("rejects changed cart, address, or totals", () => {
    const baseTotals = totals();
    const baseItem = item();
    const inputHash = buildCheckoutQuoteInputHash({
      paymentMethod: "COD",
      couponCode: "SAVE10",
      address,
      items: [baseItem],
    });
    const token = createCheckoutQuoteToken({
      paymentMethod: "COD",
      inputHash,
      resultHash: buildCheckoutQuoteResultHash(baseTotals),
      expiresAt: new Date(now.getTime() + 60_000),
      now,
    });
    const payload = validateCheckoutQuotePreflight(token, "COD", later);

    expect(() =>
      assertCheckoutQuoteMatches(payload, {
        address,
        items: [baseItem],
        couponCode: "SAVE10",
        paymentMethod: "COD",
        totals: baseTotals,
      }),
    ).not.toThrow();

    expect(() =>
      assertCheckoutQuoteMatches(payload, {
        address,
        items: [item({ quantity: money(2) })],
        couponCode: "SAVE10",
        paymentMethod: "COD",
        totals: baseTotals,
      }),
    ).toThrowError(/stale/i);

    expect(() =>
      assertCheckoutQuoteMatches(payload, {
        address: { ...address, city: "Giza" },
        items: [baseItem],
        couponCode: "SAVE10",
        paymentMethod: "COD",
        totals: baseTotals,
      }),
    ).toThrowError(/stale/i);

    expect(() =>
      assertCheckoutQuoteMatches(payload, {
        address,
        items: [baseItem],
        couponCode: "SAVE10",
        paymentMethod: "COD",
        totals: { ...baseTotals, grandTotal: money(999) },
      }),
    ).toThrowError(/stale/i);
  });

  it("caps expiry at the next incentive boundary", () => {
    const base = totals();
    const boundary = new Date(now.getTime() + 2 * 60_000).toISOString();
    const expiring = {
      ...base,
      onlineProductApplication: {
        ...base.onlineProductApplication,
        applied: true,
        reasonCode: "APPLIED" as const,
        startsAt: now.toISOString(),
        endsAt: boundary,
      },
    };
    expect(resolveCheckoutQuoteExpiry(expiring, now).toISOString()).toBe(
      boundary,
    );
  });
});
