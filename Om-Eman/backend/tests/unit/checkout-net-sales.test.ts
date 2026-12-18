import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { netSalesByItem } from "../../src/services/checkout-net-sales.js";

const decimal = (value: number) => new Prisma.Decimal(value);
const items = ["A", "B", "C"].map((id) => ({
  productPackageId: id, productId: id, categoryId: null, subcategoryId: null, lineTotal: decimal(100),
}));

describe("merchandise snapshots", () => {
  it("applies targeted online discounts before distributing coupons", () => {
    const lines = netSalesByItem(items, {
      productIds: ["A"], productPackageIds: [], categoryIds: [], subcategoryIds: [],
      excludeProductIds: [], excludeProductPackageIds: [], excludeCategoryIds: [], excludeSubcategoryIds: [],
    }, decimal(50), decimal(225));
    expect(lines.map(String)).toEqual(["45", "90", "90"]);
  });
  it("reconciles fractional discounts exactly", () => {
    const lines = netSalesByItem(items, null, decimal(0), decimal(299));
    expect(lines.reduce((sum, amount) => sum.add(amount), decimal(0)).toFixed(4)).toBe("299.0000");
  });
});
