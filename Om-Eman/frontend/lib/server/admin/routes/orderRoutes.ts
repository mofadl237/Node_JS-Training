import {
  adminOrderIdSchema,
} from "@/validation/adminOrderCommon";
import {
  adminOrderListQuerySchema,
} from "@/validation/adminOrderList";
import { adminOrderStatusBodySchema } from "@/validation/adminOrderActions";
import { monthSchema } from "@/validation/adminOverview";
import { branchCreateSchema, branchDraftSchema, branchSearchSchema } from "@/validation/adminBranchOrder";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parseOrderListQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminOrderListQuerySchema.safeParse(
    Object.fromEntries(params.entries()),
  );
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseOrderStatusBody = (body: unknown): unknown | null => {
  const parsed = adminOrderStatusBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const orderRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "GET", segments: ["orders", "branch", "packages"],
    parseQuery: (params) => {
      const parsed = branchSearchSchema.safeParse(Object.fromEntries(params));
      return parsed.success && params.size === 1 ? buildQuery(parsed.data) : null;
    },
  },
  {
    method: "POST", segments: ["orders", "branch", "quote"], parseQuery: parseEmptyQuery,
    parseBody: (value) => branchDraftSchema.safeParse(value).data ?? null,
  },
  {
    method: "POST", segments: ["orders", "branch", "create"], parseQuery: parseEmptyQuery,
    parseBody: (value) => branchCreateSchema.safeParse(value).data ?? null,
  },
  { method: "GET", segments: ["admin-views", "new-orders"], parseQuery: parseEmptyQuery },
  {
    method: "GET", segments: ["admin-views", "overview"],
    parseQuery: (params) => !params.size || (params.size === 1 && monthSchema.safeParse(params.get("month")).success) ? params : null,
  },
  {
    method: "GET",
    segments: ["admin-views", "orders"],
    parseQuery: parseOrderListQuery,
  },
  {
    method: "GET",
    segments: ["admin-views", "orders", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminOrderIdSchema,
  },
  {
    method: "POST",
    segments: ["orders", ":id", "status"],
    parseQuery: parseEmptyQuery,
    parseBody: parseOrderStatusBody,
    idSchema: adminOrderIdSchema,
  },
];
