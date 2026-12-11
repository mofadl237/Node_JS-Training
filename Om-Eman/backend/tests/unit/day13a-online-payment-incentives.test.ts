import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  parseOnlinePaymentIncentivesConfig,
  type IOnlinePaymentIncentivesConfig,
} from "../../src/services/online-payment-incentives-config.service.js";
import {
  computeOnlineProductIncentive,
  computeOnlineShippingIncentive,
  type IOnlineIncentiveItem,
} from "../../src/services/online-payment-incentives.service.js";

const zero = new Prisma.Decimal(0);
const now = new Date("2026-12-09T12:00:00.000Z");

function money(value: string | number): Prisma.Decimal {
  return new Prisma.Decimal(value);
}

function item(
  productId: string,
  lineTotal: string | number,
  overrides: Partial<IOnlineIncentiveItem> = {},
): IOnlineIncentiveItem {
  return {
    productId,
    productPackageId: `pkg-${productId}`,
    categoryId: `cat-${productId}`,
    subcategoryId: `sub-${productId}`,
    lineTotal: money(lineTotal),
    ...overrides,
  };
}

function config(
  product: unknown,
  shipping: unknown,
  configVersion: string | null = "cfg-1",
): IOnlinePaymentIncentivesConfig {
  return parseOnlinePaymentIncentivesConfig({
    product,
    shipping,
    configVersion,
  });
}

function product(input: {
  config: IOnlinePaymentIncentivesConfig;
  paymentMethod?: "COD" | "ONLINE_TRANSFER";
  subtotal?: Prisma.Decimal;
  items?: readonly IOnlineIncentiveItem[];
}) {
  return computeOnlineProductIncentive({
    paymentMethod: input.paymentMethod ?? "ONLINE_TRANSFER",
    subtotal: input.subtotal ?? money(100),
    items: input.items ?? [item("p1", 100)],
    config: input.config,
    now,
  });
}

function shipping(input: {
  config: IOnlinePaymentIncentivesConfig;
  paymentMethod?: "COD" | "ONLINE_TRANSFER";
  subtotal?: Prisma.Decimal;
  originalShipping?: Prisma.Decimal;
  items?: readonly IOnlineIncentiveItem[];
  freeShippingApplied?: boolean;
}) {
  return computeOnlineShippingIncentive({
    paymentMethod: input.paymentMethod ?? "ONLINE_TRANSFER",
    subtotal: input.subtotal ?? money(100),
    originalShipping: input.originalShipping ?? money(50),
    items: input.items ?? [item("p1", 100)],
    freeShippingApplied: input.freeShippingApplied ?? false,
    config: input.config,
    now,
  });
}

describe("Day 13A G4 online payment incentives", () => {
  it("treats missing, invalid and disabled config as no benefit", () => {
    const missing = parseOnlinePaymentIncentivesConfig(undefined);
    const invalid = parseOnlinePaymentIncentivesConfig("not-an-object");
    const disabled = config(
      { enabled: false, type: "PERCENTAGE", value: 10 },
      { enabled: false, type: "FIXED_AMOUNT", value: 10 },
    );

    expect(missing.product.status).toBe("MISSING");
    expect(missing.shipping.status).toBe("MISSING");
    expect(invalid.product.status).toBe("INVALID");
    expect(disabled.product.status).toBe("DISABLED");
    expect(disabled.shipping.status).toBe("DISABLED");
  });

  it("gives COD neither online product nor shipping discount", () => {
    const cfg = config(
      { enabled: true, type: "PERCENTAGE", value: 10 },
      { enabled: true, type: "FIXED_AMOUNT", value: 20 },
    );

    const productResult = product({ config: cfg, paymentMethod: "COD" });
    const shippingResult = shipping({ config: cfg, paymentMethod: "COD" });

    expect(productResult.onlinePaymentProductDiscount.equals(zero)).toBe(true);
    expect(productResult.application.reasonCode).toBe("PAYMENT_METHOD_COD");
    expect(shippingResult.onlinePaymentShippingDiscount.equals(zero)).toBe(true);
    expect(shippingResult.application.reasonCode).toBe("PAYMENT_METHOD_COD");
  });

  it("applies online product discount only to eligible line subtotals", () => {
    const cfg = config(
      {
        enabled: true,
        type: "PERCENTAGE",
        value: 10,
        productIds: ["p1"],
      },
      undefined,
    );
    const result = product({
      config: cfg,
      subtotal: money(200),
      items: [item("p1", 40), item("p2", 160)],
    });

    expect(result.eligibleProductSubtotal.toFixed(4)).toBe("40.0000");
    expect(result.onlinePaymentProductDiscount.toFixed(4)).toBe("4.0000");
  });

  it("applies exclusions over includes and reports no eligible items", () => {
    const cfg = config(
      {
        enabled: true,
        type: "FIXED_AMOUNT",
        value: 20,
        productIds: ["p1"],
        excludeProductPackageIds: ["pkg-p1"],
      },
      undefined,
    );
    const result = product({ config: cfg, items: [item("p1", 100)] });

    expect(result.onlinePaymentProductDiscount.equals(zero)).toBe(true);
    expect(result.application.reasonCode).toBe("NO_ELIGIBLE_ITEMS");
  });

  it("applies online shipping discount independently", () => {
    const cfg = config(undefined, {
      enabled: true,
      type: "FIXED_AMOUNT",
      value: 20,
    });
    const result = shipping({ config: cfg, originalShipping: money(50) });

    expect(result.onlinePaymentShippingDiscount.toFixed(4)).toBe("20.0000");
    expect(result.application.applied).toBe(true);
  });

  it("applies both incentives together without cancelling each other", () => {
    const cfg = config(
      { enabled: true, type: "PERCENTAGE", value: 10 },
      { enabled: true, type: "PERCENTAGE", value: 50 },
    );
    const productResult = product({ config: cfg });
    const shippingResult = shipping({ config: cfg });

    expect(productResult.onlinePaymentProductDiscount.toFixed(4)).toBe("10.0000");
    expect(shippingResult.onlinePaymentShippingDiscount.toFixed(4)).toBe("25.0000");
  });

  it("keeps the enabled incentive when the other one is disabled", () => {
    const productDisabled = config(
      { enabled: false, type: "PERCENTAGE", value: 10 },
      { enabled: true, type: "FIXED_AMOUNT", value: 15 },
    );
    const shippingDisabled = config(
      { enabled: true, type: "PERCENTAGE", value: 10 },
      { enabled: false, type: "FIXED_AMOUNT", value: 15 },
    );

    expect(
      product({ config: productDisabled }).onlinePaymentProductDiscount.equals(
        zero,
      ),
    ).toBe(true);
    expect(
      shipping({ config: productDisabled }).onlinePaymentShippingDiscount.toFixed(
        4,
      ),
    ).toBe("15.0000");
    expect(
      product({ config: shippingDisabled }).onlinePaymentProductDiscount.toFixed(
        4,
      ),
    ).toBe("10.0000");
    expect(
      shipping({
        config: shippingDisabled,
      }).onlinePaymentShippingDiscount.equals(zero),
    ).toBe(true);
  });

  it("respects start inclusive and end exclusive windows", () => {
    const before = config(
      {
        enabled: true,
        type: "PERCENTAGE",
        value: 10,
        startsAt: "2026-12-09T12:00:00.001Z",
      },
      {
        enabled: true,
        type: "FIXED_AMOUNT",
        value: 10,
        endsAt: "2026-12-09T12:00:00.000Z",
      },
    );
    const startExact = config(
      {
        enabled: true,
        type: "PERCENTAGE",
        value: 10,
        startsAt: "2026-12-09T12:00:00.000Z",
      },
      undefined,
    );
    const openEnded = config(
      { enabled: true, type: "PERCENTAGE", value: 10 },
      { enabled: true, type: "FIXED_AMOUNT", value: 10 },
    );

    expect(product({ config: before }).application.reasonCode).toBe(
      "NOT_STARTED",
    );
    expect(shipping({ config: before }).application.reasonCode).toBe("EXPIRED");
    expect(product({ config: startExact }).application.reasonCode).toBe(
      "APPLIED",
    );
    expect(product({ config: openEnded }).application.reasonCode).toBe(
      "APPLIED",
    );
    expect(shipping({ config: openEnded }).application.reasonCode).toBe(
      "APPLIED",
    );
  });

  it("enforces min order on the original subtotal", () => {
    const cfg = config(
      {
        enabled: true,
        type: "PERCENTAGE",
        value: 10,
        minOrderSubtotal: 100,
      },
      {
        enabled: true,
        type: "FIXED_AMOUNT",
        value: 10,
        minOrderSubtotal: 100,
      },
    );

    expect(
      product({ config: cfg, subtotal: money("99.9999") }).application
        .reasonCode,
    ).toBe("MIN_ORDER");
    expect(
      shipping({ config: cfg, subtotal: money("99.9999") }).application
        .reasonCode,
    ).toBe("MIN_ORDER");
    expect(
      product({ config: cfg, subtotal: money(100) }).application.reasonCode,
    ).toBe("APPLIED");
    expect(
      shipping({ config: cfg, subtotal: money(100) }).application.reasonCode,
    ).toBe("APPLIED");
  });

  it("caps percentage, fixed and max-discount amounts at their bases", () => {
    const percentage = config(
      { enabled: true, type: "PERCENTAGE", value: 100 },
      { enabled: true, type: "PERCENTAGE", value: 100 },
    );
    const maxed = config(
      {
        enabled: true,
        type: "PERCENTAGE",
        value: 100,
        maxDiscountAmount: 15,
      },
      {
        enabled: true,
        type: "FIXED_AMOUNT",
        value: 999,
        maxDiscountAmount: 12,
      },
    );

    expect(
      product({ config: percentage }).onlinePaymentProductDiscount.toFixed(4),
    ).toBe("100.0000");
    expect(
      shipping({ config: percentage }).onlinePaymentShippingDiscount.toFixed(4),
    ).toBe("50.0000");
    expect(
      product({ config: maxed }).onlinePaymentProductDiscount.toFixed(4),
    ).toBe("15.0000");
    expect(
      shipping({ config: maxed }).onlinePaymentShippingDiscount.toFixed(4),
    ).toBe("12.0000");
  });

  it("lets free shipping win over the online shipping discount", () => {
    const cfg = config(undefined, {
      enabled: true,
      type: "FIXED_AMOUNT",
      value: 20,
    });
    const result = shipping({ config: cfg, freeShippingApplied: true });

    expect(result.onlinePaymentShippingDiscount.equals(zero)).toBe(true);
    expect(result.application.reasonCode).toBe("FREE_SHIPPING_WINS");
  });

  it("requires all items to match a configured shipping scope", () => {
    const cfg = config(undefined, {
      enabled: true,
      type: "FIXED_AMOUNT",
      value: 20,
      productIds: ["p1"],
    });

    const allEligible = shipping({
      config: cfg,
      items: [item("p1", 50), item("p1", 50, { productPackageId: "pkg-p1-2" })],
    });
    const mixed = shipping({
      config: cfg,
      items: [item("p1", 50), item("p2", 50)],
    });

    expect(allEligible.onlinePaymentShippingDiscount.toFixed(4)).toBe("20.0000");
    expect(mixed.onlinePaymentShippingDiscount.equals(zero)).toBe(true);
    expect(mixed.application.reasonCode).toBe("NOT_ALL_ITEMS_ELIGIBLE");
  });

  it("accepts FIXED as an alias and rejects invalid values/dates", () => {
    const alias = config(
      { enabled: true, type: "FIXED", value: 10 },
      undefined,
    );
    const badPercentage = parseOnlinePaymentIncentivesConfig({
      product: { enabled: true, type: "PERCENTAGE", value: 101 },
    });
    const badDate = parseOnlinePaymentIncentivesConfig({
      product: {
        enabled: true,
        type: "PERCENTAGE",
        value: 10,
        startsAt: "not-a-date",
      },
    });
    const badWindow = parseOnlinePaymentIncentivesConfig({
      product: {
        enabled: true,
        type: "PERCENTAGE",
        value: 10,
        startsAt: "2026-12-10T00:00:00.000Z",
        endsAt: "2026-12-09T00:00:00.000Z",
      },
    });

    expect(alias.product.config?.type).toBe("FIXED_AMOUNT");
    expect(badPercentage.product.status).toBe("INVALID");
    expect(badDate.product.status).toBe("INVALID");
    expect(badWindow.product.status).toBe("INVALID");
  });

  it("rounds applied amounts to four decimals ROUND_HALF_UP", () => {
    const cfg = config(
      { enabled: true, type: "PERCENTAGE", value: 10 },
      { enabled: true, type: "FIXED_AMOUNT", value: "10.12345" },
    );

    expect(
      product({
        config: cfg,
        items: [item("p1", "12.34567")],
      }).onlinePaymentProductDiscount.toFixed(4),
    ).toBe("1.2346");
    expect(
      shipping({ config: cfg }).onlinePaymentShippingDiscount.toFixed(4),
    ).toBe("10.1235");
  });
});
