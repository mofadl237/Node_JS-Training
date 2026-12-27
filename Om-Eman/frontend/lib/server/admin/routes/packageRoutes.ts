import {
  adminPackageIdSchema,
  adminPackageQuerySchema,
} from "@/validation/adminPackage";
import {
  packageCreatePayloadSchema,
  packageUpdateBodySchema,
} from "@/validation/adminPackageForm";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parsePackageQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminPackageQuerySchema.safeParse(Object.fromEntries(params.entries()));
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parsePackageCreateBody = (body: unknown): unknown | null => {
  const parsed = packageCreatePayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parsePackageUpdateBody = (body: unknown): unknown | null => {
  const parsed = packageUpdateBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const packageRoutes: readonly IAdminProxyRoute[] = [
  { method: "DELETE", segments: ["product-packages", ":id"], parseQuery: parseEmptyQuery, idSchema: adminPackageIdSchema },
  {
    method: "GET",
    segments: ["product-packages"],
    parseQuery: parsePackageQuery,
  },
  {
    method: "GET",
    segments: ["product-packages", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminPackageIdSchema,
  },
  {
    method: "POST",
    segments: ["product-packages"],
    parseQuery: parseEmptyQuery,
    parseBody: parsePackageCreateBody,
  },
  {
    method: "PATCH",
    segments: ["product-packages", ":id"],
    parseQuery: parseEmptyQuery,
    parseBody: parsePackageUpdateBody,
    idSchema: adminPackageIdSchema,
  },
];
