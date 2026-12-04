import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isDatabaseUp, prisma } from "../helpers/db.js";
import {
  isPrismaError,
  mapPrismaError,
} from "../../src/shared/errors/prisma-error.mapper.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`.slice(-9);

let categoryId = "";
let subcategoryId = "";
let productId = "";
let packageId = "";

describe.skipIf(!isDbUp)("BE-17 error mapping (integration)", () => {
  beforeAll(async () => {
    const category = await prisma.category.create({
      data: {
        nameAr: "اختبار RU1",
        slug: `zz-ru1-category-${runId}`,
      },
    });
    categoryId = category.id;

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId,
        nameAr: "اختبار RU1",
        slug: `zz-ru1-subcategory-${runId}`,
      },
    });
    subcategoryId = subcategory.id;

    const product = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: "اختبار RU1",
        slug: `zz-ru1-product-${runId}`,
      },
    });
    productId = product.id;

    const productPackage = await prisma.productPackage.create({
      data: {
        productId,
        sku: `ZZ-RU1-${runId}`,
        sizeValue: 1,
        sizeUnit: "PIECE",
        sellingPrice: 100,
      },
    });
    packageId = productPackage.id;
  });

  afterAll(async () => {
    if (packageId) {
      await prisma.productPackage.deleteMany({ where: { id: packageId } });
    }
    if (productId) {
      await prisma.product.deleteMany({ where: { id: productId } });
    }
    if (subcategoryId) {
      await prisma.subcategory.deleteMany({ where: { id: subcategoryId } });
    }
    if (categoryId) {
      await prisma.category.deleteMany({ where: { id: categoryId } });
    }
  });

  it("maps a real CHECK violation to 400 CHECK_VIOLATION", async () => {
    let caught: unknown;

    try {
      await prisma.productPackage.update({
        where: { id: packageId },
        data: { compareAtPrice: 50 },
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeDefined();
    expect(mapPrismaError(caught)).toMatchObject({
      statusCode: 400,
      code: "CHECK_VIOLATION",
    });
  });

  it("maps a restricted delete to 409 and keeps non-delete P2003 at 400", async () => {
    let caught: unknown;

    try {
      await prisma.category.delete({ where: { id: categoryId } });
    } catch (error) {
      caught = error;
    }

    expect(isPrismaError(caught)).toBe(true);
    expect(mapPrismaError(caught, { isDelete: true })).toMatchObject({
      statusCode: 409,
      code: "REFERENCED_BY_OTHER_RECORDS",
    });
    expect(mapPrismaError(caught)).toMatchObject({
      statusCode: 400,
      code: "FOREIGN_KEY_ERROR",
    });
  });
});
