import { Prisma } from "@prisma/client";
import { ValidationError } from "../../../shared/errors.js";

type ITx = Prisma.TransactionClient;
const Decimal = Prisma.Decimal;

export function assertFloor(sale: Prisma.Decimal, cost: Prisma.Decimal | null) {
  if (cost && sale.lt(cost)) throw new ValidationError("Price below cost", "BELOW_COST");
}

export async function priceBundle(tx: ITx, bundleProductId: string, sale: Prisma.Decimal, strict = true, bundleSlot = 1) {
  const rows = await tx.productBundleComponent.findMany({ where: { bundleProductId, bundleSlot },
    select: { quantity: true, componentPackage: { select: {
      sellingPrice: true, compareAtPrice: true, costPrice: true, product: { select: { productType: true } },
    } } } });
  if (!rows.length) throw new ValidationError("Empty bundle", "INVALID_COMPONENT");
  let original = new Decimal(0);
  let cost = new Decimal(0);
  let complete = true;
  for (const { quantity, componentPackage: pkg } of rows) {
    if (pkg.product.productType !== "FINISHED" || !quantity.gt(0)) {
      throw new ValidationError("Invalid component", "INVALID_COMPONENT");
    }
    original = original.add((pkg.compareAtPrice ?? pkg.sellingPrice).mul(quantity));
    if (pkg.costPrice === null) complete = false;
    else cost = cost.add(pkg.costPrice.mul(quantity));
  }
  if (!complete && strict) throw new ValidationError("Cost required", "MISSING_COST");
  const costPrice = complete ? cost.toDecimalPlaces(4) : null;
  assertFloor(sale, costPrice);
  const list = original.toDecimalPlaces(4);
  return { costPrice, compareAtPrice: list.gt(sale) ? list : null };
}

export async function refreshBundle(tx: ITx, productId: string, strict = true) {
  const packages = await tx.productPackage.findMany({ where: { productId } });
  for (const pkg of packages) {
    const prices = await priceBundle(tx, productId, pkg.sellingPrice, strict || pkg.costPrice !== null, pkg.bundleSlot);
    await tx.productPackage.update({ where: { id: pkg.id }, data: prices });
  }
}

export async function refreshDependents(tx: ITx, ids: string[], except?: string) {
  if (!ids.length) return;
  const parents = await tx.productBundleComponent.findMany({ where: { componentPackageId: { in: ids } },
    distinct: ["bundleProductId"], select: { bundleProductId: true } });
  for (const { bundleProductId } of parents) {
    if (bundleProductId !== except) await refreshBundle(tx, bundleProductId, false);
  }
}
