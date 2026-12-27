import { Prisma } from "@prisma/client";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import type { IBranchDraft } from "../modules/orderActions/branch-validation.js";
import { ConflictError } from "../shared/errors.js";
import { loadCheckoutPackages, prepareCheckoutItems } from "./checkout-items.service.js";
import type { ITransactionClient } from "./document-number.service.js";

const available = {
  isActive: true, isPublished: true, stockStatus: "IN_STOCK", product: { status: "ACTIVE", archivedAt: null },
} satisfies Prisma.ProductPackageWhereInput;

export async function searchBranchPackages(q: string) {
  const match = { contains: q, mode: "insensitive" } as const;
  const rows = await prisma.productPackage.findMany({
    where: { ...available, OR: [
      { sku: match }, { barcode: match }, { nameAr: match }, { nameEn: match },
      { product: { nameAr: match } }, { product: { nameEn: match } },
    ] },
    select: { id: true, sku: true, nameAr: true, nameEn: true, sizeValue: true, sizeUnit: true,
      sellingPrice: true, product: { select: { nameAr: true, nameEn: true } } },
    orderBy: [{ product: { nameAr: "asc" } }, { sortOrder: "asc" }, { sku: "asc" }], take: 40,
  });
  return rows.map(({ product, sizeValue, sellingPrice, ...row }) => ({
    ...row, productAr: product.nameAr, productEn: product.nameEn, sizeValue: sizeValue.toString(),
    price: sellingPrice.toFixed(4), currency: env.DEFAULT_CURRENCY,
  }));
}

export async function priceBranchOrder(tx: ITransactionClient, draft: IBranchDraft) {
  const ids = draft.items.map(({ productPackageId }) => productPackageId);
  const count = await tx.productPackage.count({ where: { ...available, id: { in: ids } } });
  if (count !== ids.length) throw new ConflictError("Unavailable package", "PACKAGE_NOT_SALEABLE");
  const packages = await loadCheckoutPackages(tx, draft.items);
  const { preparedItems, subtotal } = prepareCheckoutItems(draft.items, packages);
  const shipping = new Prisma.Decimal(draft.delivery.kind === "pickup" ? 0 : draft.delivery.shipping);
  const total = subtotal.add(shipping);
  if (total.gte("100000000000000")) throw new ConflictError("Order total exceeds limit", "VALIDATION_ERROR");
  const quote = {
    subtotal: subtotal.toFixed(4), shipping: shipping.toFixed(4), total: total.toFixed(4),
    currency: env.DEFAULT_CURRENCY, missingCost: preparedItems.some((item) => item.unitCostSnapshot === null),
    lines: preparedItems.map((item) => ({
      id: item.productPackageId, price: item.unitPrice.toFixed(4), total: item.lineTotal.toFixed(4),
    })),
  };
  return { quote, preparedItems };
}
