import { prisma } from "../../../config/prisma.js";
import type { IPartsQuery } from "./validation.js";

const select = {
  id: true, sku: true, nameAr: true, sizeValue: true, sizeUnit: true, sellingPrice: true,
  compareAtPrice: true, costPrice: true, product: { select: { nameAr: true, nameEn: true } },
} as const;

export async function listParts({ q, bundleId }: IPartsQuery, owner: boolean) {
  const term = { contains: q ?? "", mode: "insensitive" } as const;
  const rows = bundleId ? await prisma.productBundleComponent.findMany({
    where: { bundleProductId: bundleId }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: { quantity: true, bundleSlot: true, componentPackage: { select } },
  }) : (await prisma.productPackage.findMany({
    where: { product: { productType: "FINISHED", status: { not: "ARCHIVED" } },
      OR: [{ sku: term }, { barcode: term }, { nameAr: term }, { nameEn: term },
        { product: { nameAr: term } }, { product: { nameEn: term } }, { product: { searchText: term } }] },
    orderBy: [{ product: { nameAr: "asc" } }, { sizeValue: "asc" }], select, take: 40,
  })).map(componentPackage => ({ componentPackage, quantity: "1", bundleSlot: 1 }));
  return rows.map(({ componentPackage: pkg, quantity, bundleSlot }) => ({
    bundleSlot,
    id: pkg.id, sku: pkg.sku, nameAr: pkg.product.nameAr, nameEn: pkg.product.nameEn,
    label: pkg.nameAr, sizeValue: pkg.sizeValue.toString(), sizeUnit: pkg.sizeUnit,
    original: (pkg.compareAtPrice ?? pkg.sellingPrice).toFixed(4), quantity: quantity.toString(),
    ...(owner ? { cost: pkg.costPrice?.toFixed(4) ?? null } : {}),
  }));
}
