import { afterAll, describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import { prisma, isDatabaseUp } from "../helpers/db.js";
import { ProductService } from "../../src/modules/product/service.js";
import { listStoreProducts } from "../../src/modules/store/products/list.js";
import { StoreCategoriesService } from "../../src/modules/store/categories/service.js";
import { StoreProductService } from "../../src/modules/store/products/service.js";

function isDedicatedCategoryTestDatabase(): boolean {
  const raw = process.env.DATABASE_URL;
  if (!raw) return false;
  try {
    return /^om_eman_multi_category_test_[0-9]{14}$/.test(
      decodeURIComponent(new URL(raw).pathname.slice(1)),
    );
  } catch {
    return false;
  }
}

const isDbUp = isDedicatedCategoryTestDatabase() && await isDatabaseUp();
const runId = `${Date.now()}`;
const categoryIds: string[] = [];
const subcategoryIds: string[] = [];
const productIds: string[] = [];

describe.skipIf(!isDbUp)("multiple product categories (isolated integration)", () => {
  const productService = new ProductService();

  afterAll(async () => {
    if (productIds.length > 0) {
      await prisma.productPackage.deleteMany({
        where: { productId: { in: productIds } },
      });
      await prisma.product.deleteMany({ where: { id: { in: productIds } } });
    }
    if (subcategoryIds.length > 0) {
      await prisma.subcategory.deleteMany({
        where: { id: { in: subcategoryIds } },
      });
    }
    if (categoryIds.length > 0) {
      await prisma.category.deleteMany({ where: { id: { in: categoryIds } } });
    }
    await prisma.$disconnect();
  });

  it("creates, updates, filters, paginates, and preserves one shared product", async () => {
    const categories = await Promise.all(
      ["primary", "second", "third", "fourth"].map((name) =>
        prisma.category.create({
          data: {
            nameAr: `Multi-category ${name} ${runId}`,
            slug: `multi-category-${name}-${runId}`,
          },
        }),
      ),
    );
    categoryIds.push(...categories.map((category) => category.id));

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId: categories[0]!.id,
        nameAr: `Multi-category subcategory ${runId}`,
        slug: `multi-category-subcategory-${runId}`,
      },
    });
    subcategoryIds.push(subcategory.id);

    const product = await productService.create({
      primarySubcategoryId: subcategory.id,
      categoryIds: [categories[0]!.id, categories[1]!.id, categories[2]!.id, categories[1]!.id],
      nameAr: `Multi-category product ${runId}`,
      slug: `multi-category-product-${runId}`,
      status: "ACTIVE",
      publishedAt: new Date(Date.now() - 1000),
    });
    productIds.push(product.id);
    await prisma.productPackage.create({
      data: {
        productId: product.id,
        sku: `MC-${runId}-1`,
        sizeValue: new Prisma.Decimal(100),
        sizeUnit: "G",
        sellingPrice: new Prisma.Decimal(25),
        isPublished: true,
      },
    });

    expect(product.categoryIds).toHaveLength(3);
    expect(await prisma.productCategory.count({ where: { productId: product.id } })).toBe(3);
    for (const category of categories.slice(0, 3)) {
      const listing = await listStoreProducts(
        { categorySlug: category.slug, sort: "newest" },
        1,
        10,
      );
      expect(listing.items.filter((item) => item.id === product.id)).toHaveLength(1);
    }

    const mismatched = await listStoreProducts(
      { categorySlug: categories[1]!.slug, subcategorySlug: subcategory.slug, sort: "newest" }, 1, 10,
    );
    expect(mismatched.items).toHaveLength(0);
    await expect(
      productService.update(product.id, {
        categoryIds: [categories[1]!.id, categories[2]!.id],
      }),
    ).rejects.toMatchObject({ code: "PRODUCT_PRIMARY_CATEGORY_REQUIRED" });

    const added = await productService.update(product.id, {
      categoryIds: [...product.categoryIds, categories[3]!.id],
    });
    expect(added.id).toBe(product.id);
    expect(added.categoryIds).toHaveLength(4);
    const removed = await productService.update(product.id, {
      categoryIds: [categories[0]!.id, categories[1]!.id, categories[3]!.id],
    });
    expect(removed.id).toBe(product.id);
    expect(removed.categoryIds).not.toContain(categories[2]!.id);
    const removedListing = await listStoreProducts(
      { categorySlug: categories[2]!.slug, sort: "newest" }, 1, 10,
    );
    expect(removedListing.meta.total).toBe(0);

    const secondProduct = await productService.create({
      primarySubcategoryId: subcategory.id,
      categoryIds: [categories[0]!.id, categories[3]!.id],
      nameAr: `Multi-category pagination product ${runId}`,
      slug: `multi-category-pagination-${runId}`,
      status: "ACTIVE",
      publishedAt: new Date(Date.now() - 1000),
    });
    productIds.push(secondProduct.id);
    await prisma.productPackage.create({
      data: {
        productId: secondProduct.id,
        sku: `MC-${runId}-2`,
        sizeValue: new Prisma.Decimal(100),
        sizeUnit: "G",
        sellingPrice: new Prisma.Decimal(40),
        isPublished: true,
      },
    });

    await prisma.productPackage.updateMany({
      where: { productId: product.id },
      data: { sellingPrice: new Prisma.Decimal(35) },
    });
    for (const category of [categories[0]!, categories[1]!, categories[3]!]) {
      const listing = await listStoreProducts(
        { categorySlug: category.slug, sort: "newest" },
        1,
        10,
      );
      const card = listing.items.find((item) => item.id === product.id);
      expect(Number(card?.price.from)).toBe(35);
    }

    const firstPage = await listStoreProducts(
      { categorySlug: categories[0]!.slug, sort: "newest" },
      1,
      1,
    );
    const secondPage = await listStoreProducts(
      { categorySlug: categories[0]!.slug, sort: "newest" },
      2,
      1,
    );
    expect(firstPage.meta.total).toBe(2);
    expect(firstPage.items[0]?.id).not.toBe(secondPage.items[0]?.id);

    await prisma.category.update({
      where: { id: categories[1]!.id },
      data: { isActive: false },
    });
    const stillVisible = await listStoreProducts(
      { categorySlug: categories[3]!.slug, sort: "newest" },
      1,
      10,
    );
    expect(stillVisible.items.map((item) => item.id)).toContain(product.id);

    const details = await new StoreProductService().getStorefrontDetail(product.slug);
    expect(details.id).toBe(product.id);
    expect(
      await prisma.product.count({ where: { slug: product.slug } }),
    ).toBe(1);
    const categoryTree = await new StoreCategoriesService().getTree();
    expect(
      categoryTree.find((item) => item.id === categories[3]!.id)?.productsCount,
    ).toBe(2);
    expect(categoryTree.find((item) => item.id === categories[0]!.id)?.productsCount).toBe(2);

    await prisma.subcategory.update({ where: { id: subcategory.id }, data: { isActive: false } });
    const inactiveListing = await listStoreProducts(
      { categorySlug: categories[3]!.slug, sort: "newest" }, 1, 10,
    );
    expect(inactiveListing.meta.total).toBe(0);
    const inactiveTree = await new StoreCategoriesService().getTree();
    expect(inactiveTree.find((item) => item.id === categories[3]!.id)?.productsCount).toBe(0);
    await prisma.subcategory.update({ where: { id: subcategory.id }, data: { isActive: true } });

    await prisma.category.delete({ where: { id: categories[1]!.id } });
    categoryIds.splice(categoryIds.indexOf(categories[1]!.id), 1);
    const afterCategoryDelete = await productService.getById(product.id);
    expect(afterCategoryDelete.categoryIds).not.toContain(categories[1]!.id);

    await productService.update(product.id, { status: "INACTIVE" });
    for (const category of [categories[0]!, categories[3]!]) {
      const hidden = await listStoreProducts(
        { categorySlug: category.slug, sort: "newest" },
        1,
        10,
      );
      expect(hidden.items.map((item) => item.id)).not.toContain(product.id);
    }
  });
});
