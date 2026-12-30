import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../../../config/prisma.js";
import { ConflictError, ValidationError } from "../../../shared/errors.js";
import { buildCreateData } from "../service.js";
import { assertFloor, priceBundle, refreshDependents } from "./pricing.js";
import type { IBuild } from "./validation.js";

type ITx = Prisma.TransactionClient;
async function createIdentity(tx: ITx, input: Exclude<IBuild, { mode: "edit" }>) {
  const { primarySubcategoryId, nameAr, descriptionAr, publish, mode } = input;
  const sub = await tx.subcategory.findFirstOrThrow({ where: { id: primarySubcategoryId, isActive: true } });
  const data = buildCreateData({ primarySubcategoryId, nameAr, descriptionAr: descriptionAr || null,
    nameEn: input.nameEn || null, descriptionEn: input.descriptionEn || null,
    slug: input.slug ?? `${mode}-${randomUUID().slice(0, 13)}`,
    productType: mode === "product" ? "FINISHED" : "PREDEFINED_BUNDLE",
    status: publish ? "ACTIVE" : "DRAFT", publishedAt: publish ? new Date() : null,
  }, [sub.categoryId]);
  return tx.product.create({ data: { ...data, images: { create: input.images.map((url, sortOrder) =>
    ({ url, sortOrder, isPrimary: sortOrder === 0 })) } }, select: { id: true, slug: true } });
}

async function setParts(tx: ITx, bundleProductId: string, input: Exclude<IBuild, { mode: "product" }>, owner: boolean) {
  const changed: string[] = [];
  for (const { id, missingCost } of input.parts) {
    if (missingCost === undefined) continue;
    if (!owner) throw new ValidationError("Invalid field", "VALIDATION_ERROR");
    const updated = await tx.productPackage.updateMany({ where: { id, costPrice: null,
      sellingPrice: { gte: missingCost }, product: { productType: "FINISHED" } }, data: { costPrice: missingCost } });
    if (!updated.count) throw new ConflictError("Check component price or reload", "COMPONENT_CHANGED");
    changed.push(id);
  }
  await tx.productBundleComponent.deleteMany({ where: { bundleProductId } });
  await tx.productBundleComponent.createMany({ data: input.parts.map(({ id, quantity }, sortOrder) =>
    ({ bundleProductId, componentPackageId: id, quantity, sortOrder })) });
  await refreshDependents(tx, changed, bundleProductId);
  return priceBundle(tx, bundleProductId, new Prisma.Decimal(input.sellingPrice));
}

export function saveBuild(input: IBuild, employee: { id: string; role: string }) {
  return prisma.$transaction(async tx => {
    const owner = employee.role === "OWNER";
    const product = input.mode === "edit" ? await tx.product.findFirstOrThrow({
      where: { id: input.bundleId, productType: "PREDEFINED_BUNDLE" }, select: { id: true, slug: true },
    }) : await createIdentity(tx, input);
    const sellingPrice = new Prisma.Decimal(input.sellingPrice);
    const prices = input.mode === "product" ? {
      costPrice: owner && input.costPrice ? new Prisma.Decimal(input.costPrice) : null,
      compareAtPrice: input.compareAtPrice ? new Prisma.Decimal(input.compareAtPrice) : null,
    } : await setParts(tx, product.id, input, owner);
    assertFloor(sellingPrice, prices.costPrice);
    if (prices.compareAtPrice?.lte(sellingPrice)) throw new ValidationError("Invalid list price", "INVALID_LIST");
    if (input.mode === "product" && input.publish && !prices.costPrice) {
      throw new ValidationError("Cost required", "MISSING_COST");
    }
    const existing = input.mode === "edit" && await tx.productPackage.findFirst({ where: { productId: product.id } });
    if (existing) {
      await tx.productPackage.update({ where: { id: existing.id }, data: { sellingPrice, ...prices } });
    } else {
      await tx.productPackage.create({ data: {
        productId: product.id, sku: (input.mode === "product" && input.sku) || `OE-${product.id.toUpperCase()}`,
        sellingPrice, ...prices, sizeValue: input.mode === "product" ? input.sizeValue : "1",
        sizeUnit: input.mode === "product" ? input.sizeUnit : "PACK", isPublished: input.mode !== "edit" && input.publish,
      } });
    }
    await tx.auditLog.create({ data: { actorEmployeeId: employee.id, action: "CATALOG_BUILD", module: "products",
      entityType: "Product", entityId: product.id, newValues: { mode: input.mode, sale: input.sellingPrice,
        costsFilled: input.mode === "product" ? [] : input.parts.filter(p => p.missingCost !== undefined).map(p => p.id) } } });
    return product;
  }, { isolationLevel: "Serializable" });
}
