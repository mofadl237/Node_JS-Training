import { describe, expect, it } from "vitest";
import { listCategoryQuerySchema } from "../../src/modules/category/validation.js";
import { listProductImageQuerySchema } from "../../src/modules/productImage/validation.js";
import { listProductPackageQuerySchema } from "../../src/modules/productPackage/validation.js";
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
