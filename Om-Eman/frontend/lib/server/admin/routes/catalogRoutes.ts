import {
  adminCategoryIdSchema,
  adminCategoryQuerySchema,
} from "@/validation/adminCategory";
import {
  adminCategoryCreateSchema,
  adminCategoryUpdateSchema,
} from "@/validation/adminCategoryForm";
import {
  adminSubcategoryIdSchema,
  adminSubcategoryQuerySchema,
} from "@/validation/adminSubcategory";
import {
  adminSubcategoryCreateSchema,
  adminSubcategoryUpdateSchema,
} from "@/validation/adminSubcategoryForm";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parseCategoryQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminCategoryQuerySchema.safeParse(Object.fromEntries(params.entries()));
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseSubcategoryQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminSubcategoryQuerySchema.safeParse(Object.fromEntries(params.entries()));
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseCategoryCreateBody = (body: unknown): unknown | null => {
  const parsed = adminCategoryCreateSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseCategoryUpdateBody = (body: unknown): unknown | null => {
  const parsed = adminCategoryUpdateSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseSubcategoryCreateBody = (body: unknown): unknown | null => {
  const parsed = adminSubcategoryCreateSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseSubcategoryUpdateBody = (body: unknown): unknown | null => {
  const parsed = adminSubcategoryUpdateSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const catalogRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "GET",
    segments: ["categories"],
    parseQuery: parseCategoryQuery,
  },
  {
    method: "POST",
    segments: ["categories"],
    parseQuery: parseEmptyQuery,
    parseBody: parseCategoryCreateBody,
  },
  {
    method: "PATCH",
    segments: ["categories", ":id"],
    parseQuery: parseEmptyQuery,
    parseBody: parseCategoryUpdateBody,
    idSchema: adminCategoryIdSchema,
  },
  {
    method: "GET",
    segments: ["subcategories"],
    parseQuery: parseSubcategoryQuery,
  },
  {
    method: "POST",
    segments: ["subcategories"],
    parseQuery: parseEmptyQuery,
    parseBody: parseSubcategoryCreateBody,
  },
  {
    method: "PATCH",
    segments: ["subcategories", ":id"],
    parseQuery: parseEmptyQuery,
    parseBody: parseSubcategoryUpdateBody,
    idSchema: adminSubcategoryIdSchema,
  },
];
