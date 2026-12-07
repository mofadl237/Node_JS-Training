import "server-only";
import type { IAdminProductImage, IAdminProductImagesResult } from "@/interface";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { adminPaginationMetaSchema, adminProductIdSchema } from "@/validation/adminProduct";
import { adminProductImageListSchema } from "@/validation/adminProductImage";

export const getAdminProductImages = async (
  productId: string,
): Promise<TAdminResult<IAdminProductImagesResult>> => {
  const parsed = adminProductIdSchema.safeParse(productId);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      unauthenticated: false,
    };
  }

  const query = new URLSearchParams({
    productId: parsed.data,
    limit: "100",
    sortBy: "sortOrder",
    sortOrder: "asc",
  });
  const result = await adminFetch<IAdminProductImage[]>(
    `product-images?${query.toString()}`,
    adminProductImageListSchema,
    adminPaginationMetaSchema,
  );
  if (!result.ok) return result;

  const total = result.meta?.total ?? result.data.length;
  return {
    ok: true,
    data: {
      items: result.data,
      total,
      isTruncated: result.data.length < total,
    },
  };
};
