import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import type { ICouponRow } from "@/interface";
import type { TLocale } from "@/lib/locale";
import CouponRow from "./CouponRow";

interface IProps {
  locale: TLocale;
  coupons: ICouponRow[];
  canEdit: boolean;
  busyCouponId: string | null;
  onAdd: () => void;
  onEdit: (coupon: ICouponRow) => void;
  onToggle: (coupon: ICouponRow) => void;
  onDelete: (coupon: ICouponRow) => void;
}

const PromotionCoupons = ({
  locale,
  coupons,
  canEdit,
  busyCouponId,
  onAdd,
  onEdit,
  onToggle,
  onDelete,
}: IProps) => {
  const t = useTranslations();

  return (
    <div className="mt-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">
          {t("dashboard.promotions.couponCount", { count: coupons.length })}
        </p>
        {canEdit ? (
          <Button size="sm" className="min-h-11" onClick={onAdd}>
            {t("dashboard.promotions.addCoupon")}
          </Button>
        ) : null}
      </div>
      {coupons.length === 0 ? (
        <p className="rounded-sm border border-dashed border-ink/15 p-3 text-sm text-ink-soft">
          {t("dashboard.promotions.noCoupons")}
        </p>
      ) : (
        <div className="space-y-2">
          {coupons.map((coupon) => (
            <CouponRow
              key={coupon.id}
              locale={locale}
              coupon={coupon}
              canEdit={canEdit}
              isBusy={busyCouponId === coupon.id}
              onEdit={onEdit}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PromotionCoupons;
