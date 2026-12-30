import "server-only";
import { z } from "zod";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import {
  revalidateCatalogTags,
  revalidateProductTags,
} from "@/lib/server/storefrontTags";
import { adminProductIdSchema, adminProductRowSchema } from "@/validation/adminProduct";
import { adminPackageRowSchema } from "@/validation/adminPackage";
import { adminProductImageRowSchema } from "@/validation/adminProductImage";
import { revalidateStorefrontTags } from "./storefrontRevalidate";

export interface IAdminWriteRevalidationState {
  previousSlug?: string;
  previousProductId?: string;
}

const readProductSlug = async (productId: string): Promise<string | undefined> => {
  const result = await adminFetch(
    `products/${encodeURIComponent(productId)}`,
    adminProductRowSchema,
  );
  return result.ok ? result.data.slug : undefined;
};

const readRowProductId = async (
  path: string,
  readProductId: (data: unknown) => string | undefined,
): Promise<string | undefined> => {
  const result = await adminFetch(path, z.unknown());
  return result.ok ? readProductId(result.data) : undefined;
};

const slugFromProductResult = (data: unknown): string | undefined => {
  const parsed = adminProductRowSchema.safeParse(data);
  return parsed.success ? parsed.data.slug : undefined;
};

const productIdFromPackageResult = (data: unknown): string | undefined => {
  const parsed = adminPackageRowSchema.safeParse(data);
  if (!parsed.success) return undefined;
  return adminProductIdSchema.safeParse(parsed.data.productId).success
    ? parsed.data.productId
    : undefined;
};

const productIdFromImageResult = (data: unknown): string | undefined => {
  const parsed = adminProductImageRowSchema.safeParse(data);
  if (!parsed.success) return undefined;
  return adminProductIdSchema.safeParse(parsed.data.productId).success
    ? parsed.data.productId
    : undefined;
};

const isCatalogPath = (path: string): boolean =>
  path.startsWith("/categories") || path.startsWith("/subcategories");

const isOrderOperationPath = (path: string): boolean =>
  /^\/(?:orders|payments|shipments|invoices)(?:\/|$)/.test(path);

const isShippingTariffPath = (path: string): boolean =>
  path.startsWith("/shipping-tariffs");

export const captureAdminWriteRevalidationState = async (
  method: string,
  path: string,
): Promise<IAdminWriteRevalidationState> => {
  if (path.startsWith("/products/") && (method === "PATCH" || method === "DELETE")) {
    const result = await adminFetch(path, adminProductRowSchema);
    return { previousSlug: result.ok ? result.data.slug : undefined };
  }
  if (path.startsWith("/product-packages/") && (method === "PATCH" || method === "DELETE")) {
    return {
      previousProductId: await readRowProductId(path, productIdFromPackageResult),
    };
  }
  if (path.startsWith("/product-images/") && (method === "PATCH" || method === "DELETE")) {
    return {
      previousProductId: await readRowProductId(path, productIdFromImageResult),
    };
  }
  return {};
};

export const revalidateAdminWrite = async (
  result: TAdminResult<unknown>,
  path: string,
  state: IAdminWriteRevalidationState,
): Promise<void> => {
  if (!result.ok || path.startsWith("/uploads/sign")) return;
  if (path === "/product-images/sync") {
    if (z.object({ removed: z.number().positive() }).safeParse(result.data).success) revalidateCatalogTags();
    return;
  }
  if (path === "/merchant-settings/ONLINE_PAYMENT_DESTINATIONS") {
    revalidateStorefrontTags(["store-settings"]);
    return;
  }
  if (path.startsWith("/merchant-settings")) return;
  if (isOrderOperationPath(path) || path.startsWith("/operations/")) return;
  if (path.startsWith("/promotions") || path.startsWith("/coupons")) return;
  if (isShippingTariffPath(path)) return;

  if (isCatalogPath(path) || path.startsWith("/products/builder/") || path.startsWith("/product-packages")) {
    revalidateCatalogTags();
    return;
  }

  const slugs = [state.previousSlug, slugFromProductResult(result.data)];
  const productIds = [
    state.previousProductId,
    productIdFromPackageResult(result.data),
    productIdFromImageResult(result.data),
  ].filter((id): id is string => typeof id === "string" && id.length > 0);

  for (const productId of [...new Set(productIds)]) {
    slugs.push(await readProductSlug(productId));
  }
  revalidateProductTags(slugs);
};
