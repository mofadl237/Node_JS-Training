import {
  adminProductIdSchema,
  adminProductQuerySchema,
} from "@/validation/adminProduct";
import {
  productCreatePayloadSchema,
  productUpdateFormSchema,
} from "@/validation/adminProductForm";
import { adminProductStatusSchema } from "@/validation/adminProductStatus";
import { buildSchema, partsQuery } from "@/validation/catalogBuild";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parseProductQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminProductQuerySchema.safeParse(Object.fromEntries(params.entries()));
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseProductCreateBody = (body: unknown): unknown | null => {
  const parsed = productCreatePayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseProductUpdateBody = (body: unknown): unknown | null => {
  const status = adminProductStatusSchema.safeParse(body);
  if (status.success) return status.data;
  const parsed = productUpdateFormSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const productRoutes: readonly IAdminProxyRoute[] = [
  { method: "GET", segments: ["products", "builder", "parts"], parseQuery(params) {
    const parsed = partsQuery.safeParse(Object.fromEntries(params));
    return parsed.success ? buildQuery(parsed.data) : null;
  } },
  { method: "POST", segments: ["products", "builder", "save"], parseQuery: parseEmptyQuery,
    parseBody: body => buildSchema.safeParse(body).data ?? null },
  { method: "DELETE", segments: ["products", ":id"], parseQuery: parseEmptyQuery, idSchema: adminProductIdSchema },
  {
    method: "GET",
    segments: ["products"],
    parseQuery: parseProductQuery,
  },
  {
    method: "GET",
    segments: ["products", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminProductIdSchema,
  },
  {
    method: "POST",
    segments: ["products"],
    parseQuery: parseEmptyQuery,
    parseBody: parseProductCreateBody,
  },
  {
    method: "PATCH",
    segments: ["products", ":id"],
    parseQuery: parseEmptyQuery,
    parseBody: parseProductUpdateBody,
    idSchema: adminProductIdSchema,
  },
];
