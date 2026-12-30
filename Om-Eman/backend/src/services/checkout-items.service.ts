import { Prisma, EProductType, EStockStatus } from "@prisma/client";
import { BadRequestError, NotFoundError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";

// Package validation and order-item snapshot preparation for checkout.
// Extracted from guest-checkout.service.ts so each file stays under the
// 200-line limit; customer-claim checkout reuses the same rules.

export interface ICheckoutItemInput {
  productPackageId: string;
  quantity: number;
}

export interface ICheckoutPackageRow {
  id: string;
  sku: string;
  nameAr: string | null;
  nameEn: string | null;
  sellingPrice: Prisma.Decimal;
  costPrice: Prisma.Decimal | null;
  compareAtPrice: Prisma.Decimal | null;
  isActive: boolean;
  isPublished: boolean;
  stockStatus: EStockStatus;
  productId: string | null;
  product: {
    nameAr: string;
    nameEn: string | null;
    productType: EProductType;
    primarySubcategory: { id: string; categoryId: string };
  };
  bundleComponents: {
    quantity: Prisma.Decimal;
    componentPackage: { sku: string; nameAr: string | null; sellingPrice: Prisma.Decimal;
      product: { nameAr: string; nameEn: string | null } };
  }[];
}

export interface IPreparedItem {
  productPackageId: string;
  productId: string | null;
  categoryId: string;
  subcategoryId: string;
  productNameArSnapshot: string;
  productNameEnSnapshot: string | null;
  packageNameArSnapshot: string | null;
  packageNameEnSnapshot: string | null;
  skuSnapshot: string;
  quantity: Prisma.Decimal;
  unitPrice: Prisma.Decimal;
  unitCostSnapshot: Prisma.Decimal | null;
  listPriceSnapshot: Prisma.Decimal;
  lineTotal: Prisma.Decimal;
  bundleSnapshot: Prisma.InputJsonValue | null;
}

function toDecimal(value: number): Prisma.Decimal {
  return new Prisma.Decimal(value.toFixed(4));
}

// Quote and checkout must load the exact same package context; otherwise the
// same cart could be priced differently by the two paths.
export async function loadCheckoutPackages(
  tx: ITransactionClient,
  items: readonly ICheckoutItemInput[],
): Promise<ICheckoutPackageRow[]> {
  const packages = await tx.productPackage.findMany({
    where: {
      id: { in: items.map((item) => item.productPackageId) },
    },
    select: {
      id: true,
      sku: true,
      nameAr: true,
      nameEn: true,
      sellingPrice: true,
      costPrice: true,
      compareAtPrice: true,
      isActive: true,
      isPublished: true,
      stockStatus: true,
      productId: true,
      bundleSlot: true,
      product: {
        select: {
          nameAr: true,
          nameEn: true,
          productType: true,
          primarySubcategory: { select: { id: true, categoryId: true } },
          bundleComponents: {
            orderBy: { sortOrder: "asc" },
            select: {
          bundleSlot: true,
          quantity: true,
          componentPackage: {
            select: {
              sku: true,
              nameAr: true,
              product: { select: { nameAr: true, nameEn: true } },
              sellingPrice: true,
            },
          },
            },
          },
        },
      },
    },
  });
  return packages.map(({ bundleSlot, product: { bundleComponents, ...product }, ...pkg }) => ({
    ...pkg, product, bundleComponents: bundleComponents.filter(part => part.bundleSlot === bundleSlot),
  }));
}

// Validates every requested package (saleable AND in stock) and builds the
// immutable item snapshots. Snapshots guarantee old orders stay correct when
// prices or names change later.
export function prepareCheckoutItems(
  items: ICheckoutItemInput[],
  packages: ICheckoutPackageRow[],
): { preparedItems: IPreparedItem[]; subtotal: Prisma.Decimal } {
  if (items.length === 0) {
    throw new BadRequestError(
      "Checkout requires at least one item",
      "CHECKOUT_EMPTY",
    );
  }
  const packagesById = new Map(packages.map((pkg) => [pkg.id, pkg]));
  let subtotal = new Prisma.Decimal(0);

  const preparedItems = items.map((item) => {
    if (!(item.quantity > 0)) {
      throw new BadRequestError(
        "Item quantities must be greater than zero",
        "CHECKOUT_INVALID_QUANTITY",
      );
    }
    const pkg = packagesById.get(item.productPackageId);
    if (!pkg) {
      throw new NotFoundError(
        `Package ${item.productPackageId} not found`,
        "PACKAGE_NOT_FOUND",
      );
    }
    if (!pkg.isActive || !pkg.isPublished) {
      throw new BadRequestError(
        `Package ${pkg.sku} is not available for sale`,
        "PACKAGE_NOT_SALEABLE",
      );
    }
    if (pkg.stockStatus === EStockStatus.OUT_OF_STOCK) {
      throw new BadRequestError(
        `Package ${pkg.sku} is currently out of stock`,
        "PACKAGE_OUT_OF_STOCK",
      );
    }

    const quantity = toDecimal(item.quantity);
    const unitPrice = pkg.sellingPrice;
    const lineTotal = unitPrice.mul(quantity);
    subtotal = subtotal.add(lineTotal);

    const bundleSnapshot =
      pkg.product.productType === EProductType.PREDEFINED_BUNDLE
        ? {
            components: pkg.bundleComponents.map((component) => ({
              sku: component.componentPackage.sku,
              nameAr: component.componentPackage.nameAr,
              productAr: component.componentPackage.product.nameAr,
              productEn: component.componentPackage.product.nameEn,
              quantity: component.quantity.toString(),
              unitPrice: component.componentPackage.sellingPrice.toString(),
            })),
          }
        : null;

    return {
      productPackageId: pkg.id,
      productId: pkg.productId,
      categoryId: pkg.product.primarySubcategory.categoryId,
      subcategoryId: pkg.product.primarySubcategory.id,
      productNameArSnapshot: pkg.product.nameAr,
      productNameEnSnapshot: pkg.product.nameEn,
      packageNameArSnapshot: pkg.nameAr,
      packageNameEnSnapshot: pkg.nameEn,
      skuSnapshot: pkg.sku,
      quantity,
      unitPrice,
      unitCostSnapshot: pkg.costPrice,
      listPriceSnapshot: pkg.compareAtPrice ?? unitPrice,
      lineTotal,
      bundleSnapshot,
    } satisfies IPreparedItem;
  });

  return { preparedItems, subtotal };
}

export { toDecimal };
