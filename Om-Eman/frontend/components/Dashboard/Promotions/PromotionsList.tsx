"use client";

import { useMemo } from "react";
import type { ICouponRow, IPromotionRow } from "@/interface";
import type { TLocale } from "@/lib/locale";
import PromotionCard from "./PromotionCard";

interface IProps {
  locale: TLocale;
  promotions: IPromotionRow[];
  coupons: ICouponRow[];
  canEdit: boolean;
  busyId: string | null;
  busyCouponId: string | null;
  onEdit: (promotion: IPromotionRow) => void;
  onToggle: (promotion: IPromotionRow) => void;
  onDelete: (promotion: IPromotionRow) => void;
  onAddCoupon: (promotionId: string) => void;
  onEditCoupon: (coupon: ICouponRow) => void;
  onToggleCoupon: (coupon: ICouponRow) => void;
  onDeleteCoupon: (coupon: ICouponRow) => void;
}

const PromotionsList = ({
  locale,
  promotions,
  coupons,
  canEdit,
  busyId,
  busyCouponId,
  onEdit,
  onToggle,
  onDelete,
  onAddCoupon,
  onEditCoupon,
  onToggleCoupon,
  onDeleteCoupon,
}: IProps) => {
  const byPromotion = useMemo(() => {
    const map = new Map<string, ICouponRow[]>();
    for (const coupon of coupons) {
      const list = map.get(coupon.promotionId) ?? [];
      list.push(coupon);
      map.set(coupon.promotionId, list);
    }
    return map;
  }, [coupons]);

  return (
    <div className="space-y-4">
      {promotions.map((promotion) => (
        <PromotionCard
          key={promotion.id}
          locale={locale}
          promotion={promotion}
          coupons={byPromotion.get(promotion.id) ?? []}
          canEdit={canEdit}
          isBusy={busyId === promotion.id}
          busyCouponId={busyCouponId}
          onEdit={onEdit}
          onToggle={onToggle}
          onDelete={onDelete}
          onAddCoupon={onAddCoupon}
          onEditCoupon={onEditCoupon}
          onToggleCoupon={onToggleCoupon}
          onDeleteCoupon={onDeleteCoupon}
        />
      ))}
    </div>
  );
};

export default PromotionsList;
