import type { IAdminSubcategoryListArgs } from "@/interface";
import { adminSubcategoryQuerySchema } from "@/validation/adminSubcategory";

export const adminCategoryUrl = (id: string): string =>
  `/api/admin/categories/${encodeURIComponent(id)}`;

export const adminSubcategoryListUrl = (args: IAdminSubcategoryListArgs): string => {
  const parsed = adminSubcategoryQuerySchema.safeParse(args);
  const params = new URLSearchParams();
  if (parsed.success) {
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) params.set(key, String(value));
    }
  }
  const suffix = params.toString();
  return `/api/admin/subcategories${suffix ? `?${suffix}` : ""}`;
};

export const adminSubcategoryUrl = (id: string): string =>
  `/api/admin/subcategories/${encodeURIComponent(id)}`;
