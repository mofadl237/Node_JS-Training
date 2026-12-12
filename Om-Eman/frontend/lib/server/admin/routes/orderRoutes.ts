import {
  adminOrderIdSchema,
} from "@/validation/adminOrderCommon";
import {
  adminOrderListQuerySchema,
} from "@/validation/adminOrderList";
import { adminOrderStatusBodySchema } from "@/validation/adminOrderActions";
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
