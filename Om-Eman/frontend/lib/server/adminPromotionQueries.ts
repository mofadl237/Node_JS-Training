import "server-only";
import type {
  ICouponRow,
  IPromotionRow,
  IPromotionsOverview,
} from "@/interface";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { adminCouponListSchema } from "@/validation/adminCoupon";
import { adminPromotionListSchema } from "@/validation/adminPromotion";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";

export const getAdminPromotionsOverview = async (): Promise<
  TAdminResult<IPromotionsOverview>
> => {
  const promotions = await adminFetch<IPromotionRow[]>(
    "promotions?limit=100&sortBy=createdAt&sortOrder=desc",
    adminPromotionListSchema,
    adminPaginationMetaSchema,
  );
  if (!promotions.ok) return promotions;

  const coupons = await adminFetch<ICouponRow[]>(
    "coupons?limit=100&sortBy=createdAt&sortOrder=desc",
    adminCouponListSchema,
    adminPaginationMetaSchema,
  );
  if (!coupons.ok) return coupons;

  return {
    ok: true,
    data: { promotions: promotions.data, coupons: coupons.data },
  };
};
