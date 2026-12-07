import type { IAdminProductImageListArgs } from "@/interface";
import { adminProductImageQuerySchema } from "@/validation/adminProductImage";

export const adminProductImageListUrl = (args: IAdminProductImageListArgs): string => {
  const parsed = adminProductImageQuerySchema.safeParse(args);
  const params = new URLSearchParams();
  if (parsed.success) {
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) params.set(key, String(value));
    }
  }
  const suffix = params.toString();
  return `/api/admin/product-images${suffix ? `?${suffix}` : ""}`;
};

export const adminProductImageUrl = (id: string): string =>
  `/api/admin/product-images/${encodeURIComponent(id)}`;

export const adminProductImageSetPrimaryUrl = (id: string): string =>
  `${adminProductImageUrl(id)}/set-primary`;
