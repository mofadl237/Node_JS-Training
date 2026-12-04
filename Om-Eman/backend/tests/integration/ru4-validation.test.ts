import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isDatabaseUp, prisma } from "../helpers/db.js";
import { ProductPackageService } from "../../src/modules/productPackage/service.js";
import { ShippingTariffService } from "../../src/modules/shippingTariff/service.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`.slice(-9);

let categoryId = "";
let subcategoryId = "";
let productId = "";
let packageId = "";
let carrierId = "";

describe.skipIf(!isDbUp)("RU4 validation and duplicate tariffs (integration)", () => {
  beforeAll(async () => {
    const category = await prisma.category.create({
      data: {
        nameAr: "RU4 Category",
        slug: `zz-ru4-cat-${runId}`,
      },
    });
    categoryId = category.id;

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId,
        nameAr: "RU4 Subcategory",
        slug: `zz-ru4-sub-${runId}`,
      },
    });
    subcategoryId = subcategory.id;

    const product = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: "RU4 Product",
        slug: `zz-ru4-product-${runId}`,
      },
    });
    productId = product.id;

    const productPackage = await prisma.productPackage.create({
      data: {
        productId,
        sku: `ZZ-RU4-PKG-${runId}`,
        sizeValue: 1,
        sizeUnit: "PIECE",
        sellingPrice: 10,
        compareAtPrice: 20,
      },
    });
    packageId = productPackage.id;

    const carrier = await prisma.shippingCarrier.create({
      data: {
        name: `ZZ RU4 Carrier ${runId}`,
        code: `ZZ-RU4-${runId}`,
        isActive: true,
      },
    });
    carrierId = carrier.id;
  });

  afterAll(async () => {
    if (carrierId) {
      await prisma.shippingTariff.deleteMany({ where: { carrierId } });
      await prisma.shippingCarrier.deleteMany({ where: { id: carrierId } });
    }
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

  it("validates ProductPackage updates against merged values", async () => {
    const service = new ProductPackageService();

    await expect(
      service.update(packageId, { sellingPrice: 25 }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "VALIDATION_ERROR",
    });
    await expect(
      service.update(packageId, { sizeValue: 0 }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "VALIDATION_ERROR",
    });

    const updated = await service.update(packageId, {
      sellingPrice: 15,
      compareAtPrice: 25,
    });
    expect(Number(updated.sellingPrice)).toBe(15);
    expect(Number(updated.compareAtPrice)).toBe(25);
  });

  it("validates ShippingTariff updates against merged values", async () => {
    const service = new ShippingTariffService();
    const tariff = await service.create({
      carrierId,
      governorate: `ZZ-RU4-ETA-${runId}`,
      city: "Cairo",
      baseCost: 10,
      etaMinDays: 1,
      etaMaxDays: 2,
    });

    await expect(
      service.update(tariff.id, { baseCost: -1 }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "VALIDATION_ERROR",
    });
    await expect(
      service.update(tariff.id, { etaMinDays: 3 }),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "VALIDATION_ERROR",
    });

    const updated = await service.update(tariff.id, {
      etaMinDays: 2,
      etaMaxDays: 2,
    });
    expect(updated.etaMinDays).toBe(2);
    expect(updated.etaMaxDays).toBe(2);
  });

  it("rejects normalized duplicates across active/inactive rows and handles null city separately", async () => {
    const service = new ShippingTariffService();
    const governorate = `ZZ-RU4-DUP-${runId}`;
    const inactiveGovernorate = `ZZ-RU4-INACTIVE-${runId}`;

    const active = await service.create({
      carrierId,
      governorate,
      city: "Cairo",
      baseCost: 10,
      etaMinDays: 1,
      etaMaxDays: 2,
      isActive: true,
    });

    await expect(
      service.create({
        carrierId,
        governorate: `  ${governorate.toLowerCase()}  `,
        city: "  cairo ",
        baseCost: 11,
        etaMinDays: 1,
        etaMaxDays: 2,
        isActive: false,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPPING_TARIFF_DUPLICATE",
    });

    const inactiveNullCity = await service.create({
      carrierId,
      governorate: inactiveGovernorate,
      city: null,
      baseCost: 12,
      etaMinDays: 1,
      etaMaxDays: 2,
      isActive: false,
    });

    await expect(
      service.create({
        carrierId,
        governorate: inactiveGovernorate.toUpperCase(),
        city: null,
        baseCost: 13,
        etaMinDays: 1,
        etaMaxDays: 2,
        isActive: true,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPPING_TARIFF_DUPLICATE",
    });

    const nullCity = await service.create({
      carrierId,
      governorate,
      city: null,
      baseCost: 14,
      etaMinDays: 1,
      etaMaxDays: 2,
      isActive: true,
    });
    expect(nullCity.id).not.toBe(active.id);

    const updated = await service.update(active.id, { baseCost: 15 });
    expect(Number(updated.baseCost)).toBe(15);

    await expect(
      service.update(active.id, {
        governorate: inactiveGovernorate,
        city: null,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SHIPPING_TARIFF_DUPLICATE",
    });

    expect(inactiveNullCity.id).toBeTruthy();
  });
});
