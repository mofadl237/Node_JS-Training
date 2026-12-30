import { Prisma } from "@prisma/client";
import { destroyUnused } from "../modules/productImage/cloud.js";
import { prisma } from "../config/prisma.js";
import { ConflictError, NotFoundError } from "../shared/errors.js";
import { isManagedSettingKey } from "../shared/managed-settings.js";
import { collectSelectorReferences } from "./merchant-settings-references.service.js";
import type { ITransactionClient } from "./document-number.service.js";

async function checkUsage(tx: ITransactionClient, packages: string[], productId?: string) {
  const bundle = await tx.productBundleComponent.findFirst({
    where: { componentPackageId: { in: packages } },
    select: { bundleProduct: { select: { nameAr: true } } },
  });
  if (bundle) throw new ConflictError(bundle.bundleProduct.nameAr, "CATALOG_IN_BUNDLE");

  const promotion = await tx.promotionTarget.findFirst({
    where: { OR: [{ productPackageId: { in: packages } }, ...(productId ? [{ productId }] : [])] },
    select: { id: true },
  });
  if (promotion) throw new ConflictError("Linked promotion", "CATALOG_IN_PROMOTION");
  const settings = await tx.systemSetting.findMany({
    where: { key: { in: ["PRODUCT_FREE_SHIPPING", "ONLINE_PAYMENT_INCENTIVES"] } },
    select: { key: true, value: true },
  });
  for (const { key, value } of settings) {
    if (!isManagedSettingKey(key) || !value || typeof value !== "object" || Array.isArray(value)) continue;
    const refs = collectSelectorReferences(key, value);
    if ((productId && refs.products.has(productId)) || packages.some((id) => refs.packages.has(id))) {
      throw new ConflictError("Referenced by commerce settings", "CATALOG_IN_SETTINGS");
    }
  }
}

export async function deleteCatalogItem(kind: "Product" | "ProductPackage", id: string, employeeId: string) {
  const images = await prisma.$transaction(async (tx) => {
    const wholeProduct = kind === "Product";
    const productId = wholeProduct ? id : (await tx.productPackage.findUnique({
      where: { id }, select: { productId: true },
    }))?.productId;
    if (!productId) throw new NotFoundError("Package not found", "PACKAGE_NOT_FOUND");
    await tx.$queryRaw`SELECT id FROM "Product" WHERE id = ${productId} FOR UPDATE`;
    const product = await tx.product.findUnique({
      where: { id: productId }, select: { productType: true, nameAr: true, slug: true },
    });
    if (!product) throw new NotFoundError("Product not found", "PRODUCT_NOT_FOUND");
    if (wholeProduct) {
      const [stock] = await tx.$queryRaw<{ held: boolean }[]>`
        SELECT ("mainKg" <> 0 OR "branchKg" <> 0 OR EXISTS (
          SELECT 1 FROM "StockMovement" m JOIN "Order" o ON o.id=m."orderId"
          WHERE m."productId"=${productId} AND o.status NOT IN ('CANCELED','DELIVERED')
        )) AS held FROM "StockBalance" WHERE "productId"=${productId} FOR UPDATE`;
      if (stock?.held) throw new ConflictError("Stock still held", "CATALOG_HAS_STOCK");
    }
    if (!wholeProduct && product.productType === "PREDEFINED_BUNDLE") {
      throw new ConflictError("Delete the entire bundle", "CATALOG_BUNDLE_PACKAGE");
    }
    const packs = await tx.$queryRaw<{ id: string; sku: string }[]>`
      SELECT id, sku FROM "ProductPackage" WHERE "productId" = ${productId} AND (${wholeProduct} OR id = ${id})
      ORDER BY id FOR UPDATE`;
    if (!wholeProduct && !packs.length) throw new NotFoundError("Package not found", "PACKAGE_NOT_FOUND");
    const ids = packs.map((pack) => pack.id);
    await checkUsage(tx, ids, wholeProduct ? productId : undefined);
    if (wholeProduct && product.productType === "PREDEFINED_BUNDLE") {
      await tx.productBundleComponent.deleteMany({ where: { bundleProductId: productId } });
      await tx.product.update({ where: { id: productId }, data: { productType: "FINISHED" } });
    }
    await tx.cartItem.deleteMany({ where: { productPackageId: { in: ids } } });
    await tx.productPackage.deleteMany({ where: { id: { in: ids }, productId } });
    const photos = wholeProduct ? await tx.productImage.findMany({ where: { productId }, select: { url: true } }) : [];
    if (wholeProduct) await tx.product.delete({ where: { id: productId } });
    await tx.auditLog.create({ data: {
      actorEmployeeId: employeeId, module: "catalog", entityType: kind, entityId: id,
      action: wholeProduct ? "PRODUCT_DELETED" : "PACKAGE_DELETED", oldValues: { ...product, packages: packs },
    } });
    return photos;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  for (const image of images) await destroyUnused(image.url);
}
