import {
  adminProductImageCreateSchema,
  adminProductImageIdSchema,
  adminProductImageQuerySchema,
  adminProductImageReorderSchema,
  adminProductImageUpdateSchema,
  imageSyncBody,
} from "@/validation/adminProductImage";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parseImageQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminProductImageQuerySchema.safeParse(Object.fromEntries(params.entries()));
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseImageCreateBody = (body: unknown): unknown | null => {
  const parsed = adminProductImageCreateSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseImageUpdateBody = (body: unknown): unknown | null => {
  const parsed = adminProductImageUpdateSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseImageReorderBody = (body: unknown): unknown | null => {
  const parsed = adminProductImageReorderSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const imageRoutes: readonly IAdminProxyRoute[] = [
  { method: "POST", segments: ["product-images", "sync"], parseQuery: parseEmptyQuery,
    parseBody: body => imageSyncBody.safeParse(body).data ?? null },
  {
    method: "GET",
    segments: ["product-images"],
    parseQuery: parseImageQuery,
  },
  {
    method: "GET",
    segments: ["product-images", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminProductImageIdSchema,
  },
  {
    method: "POST",
    segments: ["product-images"],
    parseQuery: parseEmptyQuery,
    parseBody: parseImageCreateBody,
  },
  {
    method: "PATCH",
    segments: ["product-images", ":id"],
    parseQuery: parseEmptyQuery,
    parseBody: parseImageUpdateBody,
    idSchema: adminProductImageIdSchema,
  },
  {
    method: "DELETE",
    segments: ["product-images", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminProductImageIdSchema,
  },
  {
    method: "POST",
    segments: ["product-images", ":id", "set-primary"],
    parseQuery: parseEmptyQuery,
    idSchema: adminProductImageIdSchema,
  },
  {
    method: "POST",
    segments: ["product-images", "reorder"],
    parseQuery: parseEmptyQuery,
    parseBody: parseImageReorderBody,
  },
];
