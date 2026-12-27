import { adminInvoiceIdSchema } from "@/validation/adminOrderCommon";
import {
  adminInvoiceIssueBodySchema,
  adminInvoiceVoidBodySchema,
} from "@/validation/adminInvoiceActions";
import type { IAdminProxyRoute } from "../routeTypes";
import { parseEmptyQuery } from "../routeTypes";

const parseIssueBody = (body: unknown): unknown | null => {
  const parsed = adminInvoiceIssueBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseVoidBody = (body: unknown): unknown | null => {
  const parsed = adminInvoiceVoidBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const invoiceRoutes: readonly IAdminProxyRoute[] = [
  { method: "GET", segments: ["invoices", ":id", "delivery"], parseQuery: parseEmptyQuery, idSchema: adminInvoiceIdSchema },
  { method: "POST", segments: ["invoices", ":id", "retry-delivery"], parseQuery: parseEmptyQuery, idSchema: adminInvoiceIdSchema },
  {
    method: "POST",
    segments: ["invoices"],
    parseQuery: parseEmptyQuery,
    parseBody: parseIssueBody,
  },
  {
    method: "POST",
    segments: ["invoices", ":id", "void"],
    parseQuery: parseEmptyQuery,
    parseBody: parseVoidBody,
    idSchema: adminInvoiceIdSchema,
  },
];
