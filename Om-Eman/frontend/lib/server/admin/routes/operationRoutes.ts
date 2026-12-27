import { entrySchema, memberAccessSchema, newExpenseSchema, newMemberSchema, newMovementSchema } from "@/validation/adminOperations";
import { monthSchema, reconcileSchema } from "@/validation/adminOverview";
import { campaignSchema } from "@/validation/adminCampaign";
import { parseEmptyQuery, type IAdminProxyRoute } from "../routeTypes";

const monthOnly = (params: URLSearchParams) =>
  params.size === 1 && monthSchema.safeParse(params.get("month")).success ? params : null;

export const operationRoutes: readonly IAdminProxyRoute[] = [
  { method: "POST", segments: ["operations", "reconcile"], parseQuery: parseEmptyQuery,
    parseBody: (body) => reconcileSchema.safeParse(body).data ?? null },
  { method: "GET", segments: ["operations", "campaigns"], parseQuery: parseEmptyQuery },
  { method: "POST", segments: ["operations", "campaigns"], parseQuery: parseEmptyQuery,
    parseBody: (body) => campaignSchema.safeParse(body).data ?? null },
  { method: "GET", segments: ["operations", "expenses"], parseQuery: monthOnly },
  { method: "GET", segments: ["operations", "inventory"], parseQuery: monthOnly },
  { method: "GET", segments: ["operations", "team"], parseQuery: parseEmptyQuery },
  { method: "POST", segments: ["operations", "expenses"], parseQuery: parseEmptyQuery,
    parseBody: (body) => newExpenseSchema.safeParse(body).data ?? null },
  { method: "POST", segments: ["operations", "expenses", "void"], parseQuery: parseEmptyQuery,
    parseBody: (body) => entrySchema.safeParse(body).data ?? null },
  { method: "POST", segments: ["operations", "inventory"], parseQuery: parseEmptyQuery,
    parseBody: (body) => newMovementSchema.safeParse(body).data ?? null },
  { method: "POST", segments: ["operations", "team"], parseQuery: parseEmptyQuery,
    parseBody: (body) => newMemberSchema.safeParse(body).data ?? null },
  { method: "PATCH", segments: ["operations", "team"], parseQuery: parseEmptyQuery,
    parseBody: (body) => memberAccessSchema.safeParse(body).data ?? null },
];
