import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../../../config/prisma.js";
import { ConflictError, ValidationError } from "../../../shared/errors.js";
import { buildCreateData } from "../service.js";
import { priceBundle, refreshDependents } from "./pricing.js";
import { savePackages } from "./packages.js";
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
  const changed = new Map<string, string>();
  for (const { id, missingCost } of [...input.parts, ...(input.second?.parts ?? [])]) {
    if (missingCost === undefined) continue;
    if (!owner) throw new ValidationError("Invalid field", "VALIDATION_ERROR");
    const previous = changed.get(id);
    if (previous) {
      if (!new Prisma.Decimal(previous).eq(missingCost)) throw new ConflictError("Different unit costs", "COMPONENT_CHANGED");
      continue;
    }
    const updated = await tx.productPackage.updateMany({ where: { id, costPrice: null,
      sellingPrice: { gte: missingCost }, product: { productType: "FINISHED" } }, data: { costPrice: missingCost } });
    if (!updated.count) throw new ConflictError("Check component price or reload", "COMPONENT_CHANGED");
    changed.set(id, missingCost);
  }
  const existing = await tx.productPackage.findMany({ where: { productId: bundleProductId } });
  if (!input.second && existing.some(pkg => pkg.bundleSlot === 2)) throw new ConflictError("Reload sizes", "COMPONENT_CHANGED");
  await refreshDependents(tx, [...changed.keys()], bundleProductId);
  for (const [index, size] of [input, input.second].entries()) {
    if (!size) continue;
    const bundleSlot = index + 1;
    await tx.productBundleComponent.deleteMany({ where: { bundleProductId, bundleSlot } });
    await tx.productBundleComponent.createMany({ data: size.parts.map(({ id, quantity }, sortOrder) =>
      ({ bundleProductId, bundleSlot, componentPackageId: id, quantity, sortOrder })) });
    const sellingPrice = new Prisma.Decimal(size.sellingPrice);
    const prices = await priceBundle(tx, bundleProductId, sellingPrice, true, bundleSlot);
    const pkg = existing.find(row => row.bundleSlot === bundleSlot);
    const names = input.second && !pkg?.nameAr ? { nameAr: index ? "كبيرة" : "صغيرة", nameEn: pkg?.nameEn ?? (index ? "Large" : "Small") } : {};
    if (pkg) {
      await tx.productPackage.update({ where: { id: pkg.id }, data: { sellingPrice, ...prices, ...names } });
    } else {
      await tx.productPackage.create({ data: { productId: bundleProductId, bundleSlot, ...names, sellingPrice,
        ...prices, sizeUnit: "PACK", sizeValue: "1", sortOrder: index, sku: `OE-${bundleProductId.toUpperCase()}-${bundleSlot}`,
        isPublished: input.mode === "edit" ? existing[0]?.isPublished ?? false : input.publish } });
    }
  }
  return [...changed.keys()];
}

export function saveBuild(input: IBuild, employee: { id: string; role: string }) {
  return prisma.$transaction(async tx => {
    const owner = employee.role === "OWNER";
    const product = input.mode === "edit" ? await tx.product.findFirstOrThrow({
      where: { id: input.bundleId, productType: "PREDEFINED_BUNDLE" }, select: { id: true, slug: true },
    }) : await createIdentity(tx, input);
    let costsFilled: string[] = [];
    if (input.mode === "product") await savePackages(tx, product.id, input, owner);
    else costsFilled = await setParts(tx, product.id, input, owner);
    await tx.auditLog.create({ data: { actorEmployeeId: employee.id, action: "CATALOG_BUILD", module: "products",
      entityType: "Product", entityId: product.id, newValues: { mode: input.mode, sale: input.sellingPrice,
        costsFilled } } });
    return product;
  }, { isolationLevel: "Serializable" });
}
