import { describe, expect, it } from "vitest";
import { listCategoryQuerySchema } from "../../src/modules/category/validation.js";
import { listInvoiceQuerySchema } from "../../src/modules/invoice/validation.js";
import { listInvoiceLineQuerySchema } from "../../src/modules/invoiceLine/validation.js";
import { listOrderQuerySchema } from "../../src/modules/order/validation.js";
import { listOrderItemQuerySchema } from "../../src/modules/orderItem/validation.js";
import { listOrderStatusHistoryQuerySchema } from "../../src/modules/orderStatusHistory/validation.js";
import { listPaymentQuerySchema } from "../../src/modules/payment/validation.js";
import { listProductQuerySchema } from "../../src/modules/product/validation.js";
import { listProductImageQuerySchema } from "../../src/modules/productImage/validation.js";
import { listProductPackageQuerySchema } from "../../src/modules/productPackage/validation.js";
import { listShipmentQuerySchema } from "../../src/modules/shipment/validation.js";
import { listShippingCarrierQuerySchema } from "../../src/modules/shippingCarrier/validation.js";
import { listShippingTariffQuerySchema } from "../../src/modules/shippingTariff/validation.js";
import { listSubcategoryQuerySchema } from "../../src/modules/subcategory/validation.js";

describe("generated module list filters", () => {
  it("parses required equality filters and preserves pagination/sorting", () => {
    expect(
      listProductPackageQuerySchema.parse({
        productId: "prod_1",
        q: "sku",
        page: "2",
        limit: "10",
        sortBy: "sku",
        sortOrder: "asc",
      }),
    ).toMatchObject({
      productId: "prod_1",
      q: "sku",
      page: 2,
      limit: 10,
      sortBy: "sku",
      sortOrder: "asc",
    });

    expect(listProductImageQuerySchema.parse({ productId: "prod_1" })).toMatchObject({
      productId: "prod_1",
    });
    expect(listSubcategoryQuerySchema.parse({ categoryId: "cat_1" })).toMatchObject({
      categoryId: "cat_1",
    });
    expect(listShippingTariffQuerySchema.parse({ carrierId: "car_1" })).toMatchObject({
      carrierId: "car_1",
    });
  });

  it("parses isActive=false as boolean false", () => {
    expect(listCategoryQuerySchema.parse({ isActive: "false" }).isActive).toBe(false);
    expect(listSubcategoryQuerySchema.parse({ isActive: "false" }).isActive).toBe(false);
    expect(listShippingCarrierQuerySchema.parse({ isActive: "false" }).isActive).toBe(false);
    expect(listShippingTariffQuerySchema.parse({ isActive: "false" }).isActive).toBe(false);
  });
});

describe("G1 enum and date-range list filters", () => {
  it("parses enum filters and rejects unknown enum values", () => {
    expect(listOrderQuerySchema.parse({ status: "SHIPPED" }).status).toBe("SHIPPED");
    expect(listOrderQuerySchema.parse({ paymentStatus: "CONFIRMED" }).paymentStatus).toBe(
      "CONFIRMED",
    );
    expect(
      listPaymentQuerySchema.parse({ status: "PROOF_UPLOADED", method: "COD" }),
    ).toMatchObject({ status: "PROOF_UPLOADED", method: "COD" });
    expect(listShipmentQuerySchema.parse({ status: "PICKED_UP" }).status).toBe("PICKED_UP");
    expect(listInvoiceQuerySchema.parse({ status: "VOID" }).status).toBe("VOID");
    expect(
      listProductQuerySchema.parse({ status: "ACTIVE", productType: "FINISHED" }),
    ).toMatchObject({ status: "ACTIVE", productType: "FINISHED" });

    expect(() => listOrderQuerySchema.parse({ status: "shipped" })).toThrow();
    expect(() => listPaymentQuerySchema.parse({ method: "CARD" })).toThrow();
    expect(() => listShipmentQuerySchema.parse({ status: "SHIPPING" })).toThrow();
    expect(() => listInvoiceQuerySchema.parse({ status: "DRAFT" })).toThrow();
    expect(() => listProductQuerySchema.parse({ status: "LIVE" })).toThrow();
  });

  it("parses relation and id string filters", () => {
    expect(listOrderQuerySchema.parse({ customerId: "cust_1" }).customerId).toBe("cust_1");
    expect(
      listOrderItemQuerySchema.parse({ orderId: "ord_1", productId: "prod_1" }),
    ).toMatchObject({ orderId: "ord_1", productId: "prod_1" });
    expect(listInvoiceLineQuerySchema.parse({ invoiceId: "inv_1" }).invoiceId).toBe("inv_1");
    expect(listOrderStatusHistoryQuerySchema.parse({ orderId: "ord_1" }).orderId).toBe("ord_1");
    expect(listProductQuerySchema.parse({ isFeatured: "true" }).isFeatured).toBe(true);
    expect(listProductQuerySchema.parse({ primarySubcategoryId: "sub_1" }).primarySubcategoryId).toBe(
      "sub_1",
    );
  });

  it("parses a valid created range and rejects invalid or inverted ranges", () => {
    const parsed = listOrderQuerySchema.parse({
      createdFrom: "2026-01-01T00:00:00.000Z",
      createdTo: "2026-01-31T23:59:59.000Z",
    });
    expect(parsed.createdFrom).toBe("2026-01-01T00:00:00.000Z");
    expect(parsed.createdTo).toBe("2026-01-31T23:59:59.000Z");

    expect(() => listOrderQuerySchema.parse({ createdFrom: "not-a-date" })).toThrow();
    expect(() => listOrderQuerySchema.parse({ createdTo: "2026-13-01T00:00:00.000Z" })).toThrow();
    expect(() =>
      listOrderQuerySchema.parse({
        createdFrom: "2026-02-01T00:00:00.000Z",
        createdTo: "2026-01-01T00:00:00.000Z",
      }),
    ).toThrow();
  });
});
