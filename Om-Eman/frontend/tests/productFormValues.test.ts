import { describe, expect, it } from "vitest";
import {
  buildProductCreateBody,
  buildProductUpdateBody,
  EMPTY_PRODUCT_FORM,
  productToFormValues,
} from "@/lib/productFormValues";
import type { TProductFormDirtyFields } from "@/lib/productFormValues";
import { product } from "./fixtures/productReadinessFixtures";

describe("product category assignments", () => {
  it("loads existing category assignments into edit values", () => {
    const values = productToFormValues(
      product({ categoryIds: ["category-primary", "category-extra"] }),
    );

    expect(values.categoryIds).toEqual(["category-primary", "category-extra"]);
  });

  it("submits all selected categories when creating a product", () => {
    const body = buildProductCreateBody({
      ...EMPTY_PRODUCT_FORM,
      primarySubcategoryId: "subcategory-1",
      categoryIds: ["category-1", "category-2"],
      nameAr: "Spice mix",
      slug: "spice-mix",
    });

    expect(body.categoryIds).toEqual(["category-1", "category-2"]);
  });

  it("sends the full category selection when assignments change", () => {
    const dirtyFields = {
      categoryIds: [true],
    } satisfies TProductFormDirtyFields;
    const body = buildProductUpdateBody(
      {
        ...EMPTY_PRODUCT_FORM,
        primarySubcategoryId: "subcategory-1",
        categoryIds: ["category-primary", "category-four"],
      },
      dirtyFields,
    );

    expect(body).toEqual({ categoryIds: ["category-primary", "category-four"] });
  });
});
