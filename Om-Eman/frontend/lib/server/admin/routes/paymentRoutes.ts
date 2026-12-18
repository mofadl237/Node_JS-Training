import { adminPaymentIdSchema } from "@/validation/adminOrderCommon";
import { paymentPeriodSchema } from "@/validation/adminPaymentSummary";
import {
  adminPaymentConfirmBodySchema,
  adminPaymentListQuerySchema,
  adminPaymentRejectBodySchema,
} from "@/validation/adminPayments";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parsePaymentListQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminPaymentListQuerySchema.safeParse(
    Object.fromEntries(params.entries()),
  );
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseConfirmBody = (body: unknown): unknown | null => {
  const parsed = adminPaymentConfirmBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseRejectBody = (body: unknown): unknown | null => {
  const parsed = adminPaymentRejectBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const paymentRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "GET",
    segments: ["admin-views", "payments", "summary"],
    parseQuery: (params) => {
      const result = paymentPeriodSchema.safeParse(Object.fromEntries(params));
      return result.success ? params : null;
    },
  },
  {
    method: "GET",
    segments: ["payments"],
    parseQuery: parsePaymentListQuery,
  },
  {
    method: "POST",
    segments: ["payments", ":id", "confirm"],
    parseQuery: parseEmptyQuery,
    parseBody: parseConfirmBody,
    idSchema: adminPaymentIdSchema,
  },
  {
    method: "POST",
    segments: ["payments", ":id", "reject"],
    parseQuery: parseEmptyQuery,
    parseBody: parseRejectBody,
    idSchema: adminPaymentIdSchema,
  },
];
