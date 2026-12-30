import { Prisma } from "@prisma/client";
import { ValidationError } from "../../../shared/errors.js";
import { assertFloor } from "./pricing.js";
import type { IBuild } from "./validation.js";

export async function savePackages(tx: Prisma.TransactionClient, productId: string,
  input: Extract<IBuild, { mode: "product" }>, owner: boolean) {
  const sizes = new Set<string>();
  const data = [input, ...(input.extras ?? [])].map((row, sortOrder) => {
    const sellingPrice = new Prisma.Decimal(row.sellingPrice);
    const costPrice = owner && row.costPrice ? new Prisma.Decimal(row.costPrice) : null;
    const compareAtPrice = row.compareAtPrice ? new Prisma.Decimal(row.compareAtPrice) : null;
    const sizeValue = new Prisma.Decimal(row.sizeValue);
    const key = `${row.sizeUnit}:${sizeValue}`;
    if (sizes.has(key)) throw new ValidationError("Duplicate size", "DUPLICATE_SIZE");
    sizes.add(key);
    assertFloor(sellingPrice, costPrice);
    if (compareAtPrice?.lte(sellingPrice)) throw new ValidationError("Invalid list price", "INVALID_LIST");
    if (input.publish && !costPrice) throw new ValidationError("Cost required", "MISSING_COST");
    return { productId, sizeValue, sizeUnit: row.sizeUnit, sortOrder, sellingPrice, compareAtPrice, costPrice,
      isPublished: input.publish, sku: (!sortOrder && input.sku) || `OE-${productId.toUpperCase()}-${sortOrder + 1}` };
  });
  await tx.productPackage.createMany({ data });
}
