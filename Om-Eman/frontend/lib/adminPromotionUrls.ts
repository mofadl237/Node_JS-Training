import type {
  ICouponListArgs,
  IPromotionListArgs,
} from "@/interface";
import { adminCouponQuerySchema } from "@/validation/adminCoupon";
import { adminPromotionQuerySchema } from "@/validation/adminPromotion";

const buildQuery = (params: URLSearchParams): string => {
  const suffix = params.toString();
  return suffix ? `?${suffix}` : "";
};

export const adminPromotionsListUrl = (args: IPromotionListArgs = {}): string => {
  const parsed = adminPromotionQuerySchema.safeParse(args);
  const params = new URLSearchParams();
  if (parsed.success) {
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) params.set(key, String(value));
    }
  }
  return `/api/admin/promotions${buildQuery(params)}`;
};

export const adminPromotionUrl = (id: string): string =>
  `/api/admin/promotions/${encodeURIComponent(id)}`;

export const adminCouponsListUrl = (args: ICouponListArgs = {}): string => {
  const parsed = adminCouponQuerySchema.safeParse(args);
  const params = new URLSearchParams();
  if (parsed.success) {
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) params.set(key, String(value));
    }
  }
  return `/api/admin/coupons${buildQuery(params)}`;
};

export const adminCouponUrl = (id: string): string =>
  `/api/admin/coupons/${encodeURIComponent(id)}`;
