import { adminCategoryQuerySchema } from "@/validation/adminCategory";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery } from "../routeTypes";

const parseCategoryQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminCategoryQuerySchema.safeParse(Object.fromEntries(params.entries()));
  return parsed.success ? buildQuery(parsed.data) : null;
};

export const categoryRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "GET",
    segments: ["categories"],
    parseQuery: parseCategoryQuery,
  },
];
