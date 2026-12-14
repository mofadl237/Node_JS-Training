import {
  adminPromotionIdSchema,
  adminPromotionQuerySchema,
} from "@/validation/adminPromotion";
import {
  adminPromotionCreatePayloadSchema,
  adminPromotionUpdatePayloadSchema,
} from "@/validation/adminPromotionForm";
import {
  adminCouponIdSchema,
  adminCouponQuerySchema,
} from "@/validation/adminCoupon";
import {
  adminCouponCreatePayloadSchema,
  adminCouponUpdatePayloadSchema,
} from "@/validation/adminCouponForm";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parsePromotionQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminPromotionQuerySchema.safeParse(Object.fromEntries(params.entries()));
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseCouponQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminCouponQuerySchema.safeParse(Object.fromEntries(params.entries()));
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parsePromotionCreateBody = (body: unknown): unknown | null => {
  const parsed = adminPromotionCreatePayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parsePromotionUpdateBody = (body: unknown): unknown | null => {
  const parsed = adminPromotionUpdatePayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseCouponCreateBody = (body: unknown): unknown | null => {
  const parsed = adminCouponCreatePayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseCouponUpdateBody = (body: unknown): unknown | null => {
  const parsed = adminCouponUpdatePayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const promotionRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "GET",
    segments: ["promotions"],
    parseQuery: parsePromotionQuery,
  },
  {
    method: "GET",
    segments: ["promotions", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminPromotionIdSchema,
  },
  {
    method: "POST",
    segments: ["promotions"],
    parseQuery: parseEmptyQuery,
    parseBody: parsePromotionCreateBody,
  },
  {
    method: "PATCH",
    segments: ["promotions", ":id"],
    parseQuery: parseEmptyQuery,
    parseBody: parsePromotionUpdateBody,
    idSchema: adminPromotionIdSchema,
  },
  {
    method: "DELETE",
    segments: ["promotions", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminPromotionIdSchema,
  },
  {
    method: "GET",
    segments: ["coupons"],
    parseQuery: parseCouponQuery,
  },
  {
    method: "GET",
    segments: ["coupons", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminCouponIdSchema,
  },
  {
    method: "POST",
    segments: ["coupons"],
    parseQuery: parseEmptyQuery,
    parseBody: parseCouponCreateBody,
  },
  {
    method: "PATCH",
    segments: ["coupons", ":id"],
    parseQuery: parseEmptyQuery,
    parseBody: parseCouponUpdateBody,
    idSchema: adminCouponIdSchema,
  },
  {
    method: "DELETE",
    segments: ["coupons", ":id"],
    parseQuery: parseEmptyQuery,
    idSchema: adminCouponIdSchema,
  },
];
