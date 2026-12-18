import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { moduleMetadata } from "../../src/modules/module-metadata.js";
import {
  createProductSchema,
  updateProductSchema,
} from "../../src/modules/product/validation.js";

const root = process.cwd();

describe("multiple product categories", () => {
  it("keeps legacy product requests valid and validates supplied category IDs", () => {
    const legacy = createProductSchema.safeParse({
      primarySubcategoryId: "subcategory-1",
      nameAr: "Spice mix",
      slug: "spice-mix",
    });
    const multiCategory = createProductSchema.safeParse({
      primarySubcategoryId: "subcategory-1",
      categoryIds: ["category-1", "category-2"],
      nameAr: "Spice mix",
      slug: "spice-mix",
    });
    const emptySelection = updateProductSchema.safeParse({ categoryIds: [] });

    expect(legacy.success).toBe(true);
    expect(multiCategory.success).toBe(true);
    expect(emptySelection.success).toBe(false);
  });

  it("keeps the join table out of generated CRUD and documents the product array", () => {
    const product = moduleMetadata.find((item) => item.modelName === "Product");
    const categoryIds = product?.responseFields.find(
      (field) => field.name === "categoryIds",
    );
    const generator = readFileSync(
      path.join(root, "scripts", "generate-modules.ts"),
      "utf8",
    );

    expect(categoryIds).toMatchObject({ type: "String", isArray: true });
    expect(generator).toContain('"ProductCategory"');
    expect(generator).toMatch(/SPECIALIZED_MODULE_MODELS = new Set\(\[[^\]]*"Product"/);
    expect(generator).toMatch(/SPECIALIZED_MODULE_MODELS = new Set\(\[[^\]]*"ProductPackage"/);
  });

  it("backfills every legacy product from its primary subcategory", () => {
    const migration = readFileSync(
      path.join(
        root,
        "prisma",
        "migrations-manual",
        "20261213_multiple_product_categories.sql",
      ),
      "utf8",
    );

    expect(migration).toMatch(
      /INSERT INTO "ProductCategory" \("productId", "categoryId"\)[\s\S]*?FROM "Product" p[\s\S]*?JOIN "Subcategory" s ON s\."id" = p\."primarySubcategoryId"/,
    );
    expect(migration).toContain('ON CONFLICT ("productId", "categoryId") DO NOTHING');
  });
});
