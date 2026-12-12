import { describe, expect, it } from "vitest";
import type { IOrderItem } from "@/interface";
import {
  orderCustomerName,
  orderItemName,
  orderPackageName,
  toDateInputValue,
} from "@/lib/orderFormat";

const item: IOrderItem = {
  id: "item-1",
  productId: null,
  productPackageId: null,
  productNameArSnapshot: "عطر الورد",
  productNameEnSnapshot: "Rose perfume",
  packageNameArSnapshot: "عبوة 50 مل",
  packageNameEnSnapshot: "50 ml bottle",
  skuSnapshot: "SKU-1",
  quantity: "2",
  unitPrice: "100.00",
  discountAmount: "0.00",
  taxRateSnapshot: "14.00",
  taxAmount: "14.00",
  lineTotal: "228.00",
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-01T10:00:00.000Z",
};

describe("G2 order format helpers", () => {
  it("joins the customer name and trims empty parts", () => {
    expect(orderCustomerName({ firstName: "Mona", lastName: "Ali" }, "Fallback")).toBe("Mona Ali");
    expect(orderCustomerName({ firstName: "Mona", lastName: null }, "Fallback")).toBe("Mona");
    expect(orderCustomerName({ firstName: "  ", lastName: "Ali" }, "Fallback")).toBe("Ali");
    expect(orderCustomerName({ firstName: null, lastName: "  " }, "Fallback")).toBe("Fallback");
  });

  it("uses the localized product and package snapshot names", () => {
    expect(orderItemName("en", item)).toBe("Rose perfume");
    expect(orderItemName("ar", item)).toBe("عطر الورد");
    expect(orderPackageName("en", item)).toBe("50 ml bottle");
    expect(orderPackageName("ar", item)).toBe("عبوة 50 مل");
  });

  it("falls back to the Arabic snapshots when English is missing", () => {
    const withoutEnglish: IOrderItem = {
      ...item,
      productNameEnSnapshot: null,
      packageNameEnSnapshot: null,
    };
    expect(orderItemName("en", withoutEnglish)).toBe("عطر الورد");
    expect(orderPackageName("en", withoutEnglish)).toBe("عبوة 50 مل");
  });

  it("converts ISO dates to date input values safely", () => {
    expect(toDateInputValue("2026-03-05T18:30:00.000Z")).toBe("2026-03-05");
    expect(toDateInputValue(null)).toBe("");
    expect(toDateInputValue(undefined)).toBe("");
    expect(toDateInputValue("not-a-date")).toBe("");
  });
});
