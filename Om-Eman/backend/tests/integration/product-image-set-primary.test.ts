import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EEmployeeRole } from "@prisma/client";
import { isDatabaseUp, prisma } from "../helpers/db.js";
import { ProductImageService } from "../../src/modules/productImage/service.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`.slice(-9);
const action = "PRODUCT_IMAGE_SET_PRIMARY";

let employeeId = "";
let categoryId = "";
let subcategoryId = "";
let productAId = "";
let productBId = "";
let oldPrimaryId = "";
let newPrimaryId = "";
let thirdImageId = "";
let productBPrimaryId = "";

describe.skipIf(!isDbUp)("ProductImage set-primary (integration)", () => {
  beforeAll(async () => {
    const employee = await prisma.employee.create({
      data: {
        fullName: "RU5 Audit Actor",
        email: `zz-ru5-actor-${runId}@om-eman.test`,
        passwordHash: "test-hash",
        role: EEmployeeRole.ADMIN,
      },
    });
    employeeId = employee.id;

    const category = await prisma.category.create({
      data: {
        nameAr: "RU5 Category",
        slug: `zz-ru5-cat-${runId}`,
      },
    });
    categoryId = category.id;

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId,
        nameAr: "RU5 Subcategory",
        slug: `zz-ru5-sub-${runId}`,
      },
    });
    subcategoryId = subcategory.id;

    const productA = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: "RU5 Product A",
        slug: `zz-ru5-product-a-${runId}`,
      },
    });
    productAId = productA.id;

    const productB = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: "RU5 Product B",
        slug: `zz-ru5-product-b-${runId}`,
      },
    });
    productBId = productB.id;

    const oldPrimary = await prisma.productImage.create({
      data: {
        productId: productAId,
        url: `https://example.com/zz-ru5-old-${runId}.jpg`,
        isPrimary: true,
      },
    });
    oldPrimaryId = oldPrimary.id;

    const newPrimary = await prisma.productImage.create({
      data: {
        productId: productAId,
        url: `https://example.com/zz-ru5-new-${runId}.jpg`,
        isPrimary: false,
      },
    });
    newPrimaryId = newPrimary.id;

    const thirdImage = await prisma.productImage.create({
      data: {
        productId: productAId,
        url: `https://example.com/zz-ru5-third-${runId}.jpg`,
        isPrimary: false,
      },
    });
    thirdImageId = thirdImage.id;

    const productBPrimary = await prisma.productImage.create({
      data: {
        productId: productBId,
        url: `https://example.com/zz-ru5-b-${runId}.jpg`,
        isPrimary: true,
      },
    });
    productBPrimaryId = productBPrimary.id;
  });

  afterAll(async () => {
    await prisma.$transaction(
      async (tx) => {
        await tx.$executeRawUnsafe("SET session_replication_role = replica");
        if (employeeId) {
          await tx.auditLog.deleteMany({ where: { actorEmployeeId: employeeId } });
        }
        if (productAId || productBId) {
          await tx.productImage.deleteMany({
            where: { productId: { in: [productAId, productBId].filter(Boolean) } },
          });
          await tx.product.deleteMany({
            where: { id: { in: [productAId, productBId].filter(Boolean) } },
          });
        }
        if (subcategoryId) {
          await tx.subcategory.deleteMany({ where: { id: subcategoryId } });
        }
        if (categoryId) {
          await tx.category.deleteMany({ where: { id: categoryId } });
        }
        if (employeeId) {
          await tx.employee.deleteMany({ where: { id: employeeId } });
        }
        await tx.$executeRawUnsafe("SET session_replication_role = DEFAULT");
      },
      { timeout: 30_000, maxWait: 30_000 },
    );
  });

  it("returns 404 for a missing image without writing audit", async () => {
    await expect(
      new ProductImageService().setPrimary("zz-ru5-missing", employeeId),
    ).rejects.toMatchObject({
      statusCode: 404,
      code: "PRODUCTIMAGE_NOT_FOUND",
    });

    expect(
      await prisma.auditLog.count({
        where: { actorEmployeeId: employeeId, action, entityId: "zz-ru5-missing" },
      }),
    ).toBe(0);
  });

  it("switches the primary image atomically and scopes the change to its product", async () => {
    const updated = await new ProductImageService().setPrimary(
      newPrimaryId,
      employeeId,
    );

    expect(updated.id).toBe(newPrimaryId);
    expect(updated.isPrimary).toBe(true);

    const images = await prisma.productImage.findMany({
      where: { id: { in: [oldPrimaryId, newPrimaryId, productBPrimaryId] } },
      select: { id: true, isPrimary: true },
    });
    const byId = new Map(images.map((image) => [image.id, image.isPrimary]));
    expect(byId.get(oldPrimaryId)).toBe(false);
    expect(byId.get(newPrimaryId)).toBe(true);
    expect(byId.get(productBPrimaryId)).toBe(true);

    const audits = await prisma.auditLog.findMany({
      where: { actorEmployeeId: employeeId, action, entityId: newPrimaryId },
    });
    expect(audits).toHaveLength(1);
    expect(audits[0]).toMatchObject({
      actorEmployeeId: employeeId,
      action,
      module: "productImage",
      entityType: "ProductImage",
      entityId: newPrimaryId,
      result: "SUCCESS",
      oldValues: {
        productId: productAId,
        primaryImageId: oldPrimaryId,
      },
      newValues: {
        productId: productAId,
        primaryImageId: newPrimaryId,
      },
    });
  });

  it("returns success without a new audit when the image is already primary", async () => {
    const service = new ProductImageService();
    const before = await prisma.auditLog.count({
      where: { actorEmployeeId: employeeId, action },
    });

    const result = await service.setPrimary(newPrimaryId, employeeId);

    expect(result.id).toBe(newPrimaryId);
    expect(result.isPrimary).toBe(true);
    expect(
      await prisma.auditLog.count({
        where: { actorEmployeeId: employeeId, action },
      }),
    ).toBe(before);
  });

  it("handles concurrent primary switches without leaving inconsistent state", async () => {
    const service = new ProductImageService();
    const before = await prisma.auditLog.count({
      where: { actorEmployeeId: employeeId, action },
    });

    const results = await Promise.allSettled([
      service.setPrimary(oldPrimaryId, employeeId),
      service.setPrimary(thirdImageId, employeeId),
    ]);

    expect(results.every((result) => result.status === "fulfilled")).toBe(true);
    expect(
      await prisma.productImage.count({
        where: { productId: productAId, isPrimary: true },
      }),
    ).toBe(1);
    expect(
      await prisma.auditLog.count({
        where: { actorEmployeeId: employeeId, action },
      }),
    ).toBe(before + 2);
  });
});
