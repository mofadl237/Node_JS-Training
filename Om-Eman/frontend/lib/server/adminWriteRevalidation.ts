import "server-only";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { revalidateStorefrontProduct } from "@/lib/server/storefrontRevalidate";
import { adminProductIdSchema, adminProductRowSchema } from "@/validation/adminProduct";
import { adminPackageRowSchema } from "@/validation/adminPackage";

export interface IAdminWriteRevalidationState {
  previousSlug?: string;
  previousProductId?: string;
}

const readProductSlug = async (path: string): Promise<string | undefined> => {
  const result = await adminFetch(path, adminProductRowSchema);
  return result.ok ? result.data.slug : undefined;
};

const readPackageProductId = async (path: string): Promise<string | undefined> => {
  const result = await adminFetch(path, adminPackageRowSchema);
  return result.ok ? result.data.productId : undefined;
};

const slugFromWriteResult = (data: unknown): string | undefined => {
  const parsed = adminProductRowSchema.safeParse(data);
  return parsed.success ? parsed.data.slug : undefined;
};

const productIdFromWriteResult = (data: unknown): string | undefined => {
  const parsed = adminPackageRowSchema.safeParse(data);
  if (!parsed.success) return undefined;
  return adminProductIdSchema.safeParse(parsed.data.productId).success
    ? parsed.data.productId
    : undefined;
};

export const captureAdminWriteRevalidationState = async (
  method: string,
  path: string,
): Promise<IAdminWriteRevalidationState> => {
  if (method !== "PATCH") return {};
  if (path.startsWith("/products/")) {
    return { previousSlug: await readProductSlug(path) };
  }
  if (path.startsWith("/product-packages/")) {
    return { previousProductId: await readPackageProductId(path) };
  }
  return {};
};

export const revalidateAdminWrite = async (
  result: TAdminResult<unknown>,
  shouldRevalidate: boolean,
  state: IAdminWriteRevalidationState,
): Promise<void> => {
  if (!result.ok || !shouldRevalidate) return;

  const slugs = [state.previousSlug, slugFromWriteResult(result.data)];
  const productIds = [
    state.previousProductId,
    productIdFromWriteResult(result.data),
  ].filter((id): id is string => typeof id === "string" && id.length > 0);

  for (const productId of [...new Set(productIds)]) {
    slugs.push(await readProductSlug(`products/${productId}`));
  }
  revalidateStorefrontProduct(slugs);
};
