"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { useCouponActions } from "@/hooks/useCouponActions";
import { usePromotionActions } from "@/hooks/usePromotionActions";
import type { ICouponRow, IPromotionRow } from "@/interface";
import type { TLocale } from "@/lib/locale";
import CouponDialog from "./CouponDialog";
import PromotionDialog from "./PromotionDialog";
import PromotionsList from "./PromotionsList";

interface IProps {
  locale: TLocale;
  canEdit: boolean;
  promotions: IPromotionRow[];
  coupons: ICouponRow[];
}

type TPromotionDialogState =
  | { mode: "create" }
  | { mode: "edit"; promotion: IPromotionRow }
  | null;

type TCouponDialogState =
  | { promotionId: string; coupon: ICouponRow | null }
  | null;

const PromotionsContent = ({ locale, canEdit, promotions, coupons }: IProps) => {
  const t = useTranslations();
  const [promotionDialog, setPromotionDialog] = useState<TPromotionDialogState>(null);
  const [couponDialog, setCouponDialog] = useState<TCouponDialogState>(null);
  const { busyId, toggle, remove } = usePromotionActions();
  const couponActions = useCouponActions();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 motion-safe:animate-fade-up motion-reduce:animation-none">
        <div className="space-y-1">
          <h1 className="font-display text-3xl text-ink">{t("dashboard.promotions.title")}</h1>
          <p className="max-w-2xl text-ink-soft">{t("dashboard.promotions.subtitle")}</p>
        </div>
        {canEdit ? (
          <Button
            className="motion-safe:hover:-translate-y-0.5 motion-reduce:transform-none"
            onClick={() => setPromotionDialog({ mode: "create" })}
          >
            <Plus aria-hidden className="size-4" />
            {t("dashboard.promotions.addPromotion")}
          </Button>
        ) : (
          <p className="text-sm text-ink-soft">{t("dashboard.promotions.readOnly")}</p>
        )}
      </div>

      {promotions.length === 0 ? (
        <EmptyState
          title={t("dashboard.promotions.emptyTitle")}
          body={t("dashboard.promotions.emptyBody")}
        />
      ) : (
        <PromotionsList
          locale={locale}
          promotions={promotions}
          coupons={coupons}
          canEdit={canEdit}
          busyId={busyId}
          busyCouponId={couponActions.busyCouponId}
          onEdit={(promotion) => setPromotionDialog({ mode: "edit", promotion })}
          onToggle={(promotion) => void toggle(promotion)}
          onDelete={(promotion) => void remove(promotion)}
          onAddCoupon={(promotionId) => setCouponDialog({ promotionId, coupon: null })}
          onEditCoupon={(coupon) =>
            setCouponDialog({ promotionId: coupon.promotionId, coupon })
          }
          onToggleCoupon={(coupon) => void couponActions.toggle(coupon)}
          onDeleteCoupon={(coupon) => void couponActions.remove(coupon)}
        />
      )}

      {promotionDialog ? (
        <PromotionDialog
          promotion={promotionDialog.mode === "edit" ? promotionDialog.promotion : null}
          onClose={() => setPromotionDialog(null)}
        />
      ) : null}
      {couponDialog ? (
          <CouponDialog
            shippingMode={promotions.find((row) => row.id === couponDialog.promotionId)?.shippingMode}
            promotionId={couponDialog.promotionId}
          coupon={couponDialog.coupon}
          onClose={() => setCouponDialog(null)}
        />
      ) : null}
    </div>
  );
};

export default PromotionsContent;
