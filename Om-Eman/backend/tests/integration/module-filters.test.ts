import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isDatabaseUp, prisma } from "../helpers/db.js";
import { CategoryService } from "../../src/modules/category/service.js";
import { OrderService } from "../../src/modules/order/service.js";
import { ProductService } from "../../src/modules/product/service.js";
import { ProductImageService } from "../../src/modules/productImage/service.js";
import { ProductPackageService } from "../../src/modules/productPackage/service.js";
import { ShippingCarrierService } from "../../src/modules/shippingCarrier/service.js";
import { ShippingTariffService } from "../../src/modules/shippingTariff/service.js";
import { SubcategoryService } from "../../src/modules/subcategory/service.js";

const isDbUp = await isDatabaseUp();
const runId = `${Date.now()}`.slice(-9);

let categoryAId = "";
let categoryBId = "";
let subcategoryAId = "";
let subcategoryBId = "";
let subcategoryOtherId = "";
let productAId = "";
let productBId = "";
let packageAId = "";
let packageBId = "";
let imageAId = "";
let imageBId = "";
let carrierAId = "";
let carrierBId = "";
let tariffAId = "";
let tariffBId = "";
let customerId = "";
let orderAId = "";
let orderBId = "";

describe.skipIf(!isDbUp)("RU2 module equality filters (integration)", () => {
  beforeAll(async () => {
    const categoryA = await prisma.category.create({
      data: {
        nameAr: "RU2 A",
        slug: `zz-ru2-cat-a-${runId}`,
        isActive: true,
      },
    });
    categoryAId = categoryA.id;

    const categoryB = await prisma.category.create({
      data: {
        nameAr: "RU2 B",
        slug: `zz-ru2-cat-b-${runId}`,
        isActive: false,
      },
    });
    categoryBId = categoryB.id;

    const subcategoryA = await prisma.subcategory.create({
      data: {
        categoryId: categoryAId,
        nameAr: "RU2 Sub A",
        slug: `zz-ru2-sub-a-${runId}`,
        isActive: true,
      },
    });
    subcategoryAId = subcategoryA.id;

    const subcategoryB = await prisma.subcategory.create({
      data: {
        categoryId: categoryAId,
        nameAr: "RU2 Sub B",
        slug: `zz-ru2-sub-b-${runId}`,
        isActive: false,
      },
    });
    subcategoryBId = subcategoryB.id;

    const subcategoryOther = await prisma.subcategory.create({
      data: {
        categoryId: categoryBId,
        nameAr: "RU2 Sub Other",
        slug: `zz-ru2-sub-other-${runId}`,
        isActive: true,
      },
    });
    subcategoryOtherId = subcategoryOther.id;

    const productA = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryAId,
        nameAr: "RU2 Product A",
        slug: `zz-ru2-prod-a-${runId}`,
      },
    });
    productAId = productA.id;

    const productB = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryAId,
        nameAr: "RU2 Product B",
        slug: `zz-ru2-prod-b-${runId}`,
      },
    });
    productBId = productB.id;

    const packageA = await prisma.productPackage.create({
      data: {
        productId: productAId,
        sku: `ZZ-RU2-A-${runId}`,
        sizeValue: 1,
        sizeUnit: "PIECE",
        sellingPrice: 10,
      },
    });
    packageAId = packageA.id;

    const packageB = await prisma.productPackage.create({
      data: {
        productId: productBId,
        sku: `ZZ-RU2-B-${runId}`,
        sizeValue: 1,
        sizeUnit: "PIECE",
        sellingPrice: 20,
      },
    });
    packageBId = packageB.id;

    const imageA = await prisma.productImage.create({
      data: { productId: productAId, url: `https://example.com/zz-ru2-a-${runId}.jpg` },
    });
    imageAId = imageA.id;

    const imageB = await prisma.productImage.create({
      data: { productId: productBId, url: `https://example.com/zz-ru2-b-${runId}.jpg` },
    });
    imageBId = imageB.id;

    const carrierA = await prisma.shippingCarrier.create({
      data: { name: `ZZ RU2 Carrier A ${runId}`, code: `ZZ-RU2-A-${runId}`, isActive: true },
    });
    carrierAId = carrierA.id;

    const carrierB = await prisma.shippingCarrier.create({
      data: { name: `ZZ RU2 Carrier B ${runId}`, code: `ZZ-RU2-B-${runId}`, isActive: false },
    });
    carrierBId = carrierB.id;

    const tariffA = await prisma.shippingTariff.create({
      data: {
        carrierId: carrierAId,
        governorate: `ZZ-RU2-${runId}`,
        city: "A",
        baseCost: 10,
        etaMinDays: 1,
        etaMaxDays: 2,
        isActive: true,
      },
    });
    tariffAId = tariffA.id;

    const tariffB = await prisma.shippingTariff.create({
      data: {
        carrierId: carrierBId,
        governorate: `ZZ-RU2-${runId}`,
        city: "B",
        baseCost: 20,
        etaMinDays: 2,
        etaMaxDays: 3,
        isActive: false,
      },
    });
    tariffBId = tariffB.id;

    const customer = await prisma.customer.create({
      data: {
        firstName: "RU2",
        lastName: `G1 ${runId}`,
        phone: `+2099${runId}`,
      },
    });
    customerId = customer.id;

    const orderA = await prisma.order.create({
      data: {
        orderNumber: `ZZ-RU2-OA-${runId}`,
        trackingToken: `zz-ru2-ta-${runId}`,
        customerId,
        status: "RECEIVED",
        paymentStatus: "PENDING",
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
      },
    });
    orderAId = orderA.id;

    const orderB = await prisma.order.create({
      data: {
        orderNumber: `ZZ-RU2-OB-${runId}`,
        trackingToken: `zz-ru2-tb-${runId}`,
        customerId,
        status: "CONFIRMED",
        paymentStatus: "CONFIRMED",
        createdAt: new Date("2025-06-01T00:00:00.000Z"),
      },
    });
    orderBId = orderB.id;
  });

  afterAll(async () => {
    await prisma.order.deleteMany({ where: { id: { in: [orderAId, orderBId].filter(Boolean) } } });
    await prisma.customer.deleteMany({ where: { id: { in: [customerId].filter(Boolean) } } });
    await prisma.shippingTariff.deleteMany({ where: { id: { in: [tariffAId, tariffBId].filter(Boolean) } } });
    await prisma.shippingCarrier.deleteMany({ where: { id: { in: [carrierAId, carrierBId].filter(Boolean) } } });
    await prisma.productImage.deleteMany({ where: { id: { in: [imageAId, imageBId].filter(Boolean) } } });
    await prisma.productPackage.deleteMany({ where: { id: { in: [packageAId, packageBId].filter(Boolean) } } });
    await prisma.product.deleteMany({ where: { id: { in: [productAId, productBId].filter(Boolean) } } });
    await prisma.subcategory.deleteMany({ where: { id: { in: [subcategoryAId, subcategoryBId, subcategoryOtherId].filter(Boolean) } } });
    await prisma.category.deleteMany({ where: { id: { in: [categoryAId, categoryBId].filter(Boolean) } } });
  });

  it("filters product packages and images by productId", async () => {
    const packages = await new ProductPackageService().list({ productId: productAId } as any);
    expect(packages.items.map((item) => item.id)).toEqual([packageAId]);

    const images = await new ProductImageService().list({ productId: productAId } as any);
    expect(images.items.map((item) => item.id)).toEqual([imageAId]);
  });

  it("filters categories/subcategories/carriers/tariffs by isActive false", async () => {
    const categories = await new CategoryService().list({ isActive: false, q: "RU2" } as any);
    expect(categories.items.some((item) => item.id === categoryBId)).toBe(true);
    expect(categories.items.every((item) => item.isActive === false)).toBe(true);

    const subcategories = await new SubcategoryService().list({ categoryId: categoryAId, isActive: false } as any);
    expect(subcategories.items.map((item) => item.id)).toEqual([subcategoryBId]);

    const carriers = await new ShippingCarrierService().list({ isActive: false, q: "ZZ RU2 Carrier" } as any);
    expect(carriers.items.some((item) => item.id === carrierBId)).toBe(true);
    expect(carriers.items.every((item) => item.isActive === false)).toBe(true);

    const tariffs = await new ShippingTariffService().list({ carrierId: carrierBId, isActive: false } as any);
    expect(tariffs.items.map((item) => item.id)).toEqual([tariffBId]);
  });

  it("filters orders by enum status, customerId and createdAt range", async () => {
    const service = new OrderService();

    const confirmed = await service.list({ status: "CONFIRMED", customerId } as any);
    expect(confirmed.items.map((item) => item.id)).toEqual([orderBId]);

    const received = await service.list({ status: "RECEIVED", customerId } as any);
    expect(received.items.map((item) => item.id)).toEqual([orderAId]);

    const ranged = await service.list({
      customerId,
      createdFrom: "2025-05-01T00:00:00.000Z",
      createdTo: "2025-12-31T23:59:59.000Z",
    } as any);
    expect(ranged.items.map((item) => item.id)).toEqual([orderBId]);
  });

  it("filters products by enum status, primary subcategory and isFeatured", async () => {
    const service = new ProductService();

    const bySubcategory = await service.list({ primarySubcategoryId: subcategoryAId } as any);
    expect(new Set(bySubcategory.items.map((item) => item.id))).toEqual(
      new Set([productAId, productBId]),
    );

    const drafts = await service.list({
      primarySubcategoryId: subcategoryAId,
      status: "DRAFT",
      productType: "FINISHED",
    } as any);
    expect(new Set(drafts.items.map((item) => item.id))).toEqual(
      new Set([productAId, productBId]),
    );

    const featured = await service.list({
      primarySubcategoryId: subcategoryAId,
      isFeatured: true,
    } as any);
    expect(featured.items).toEqual([]);
  });
});
