import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { ICouponRow, IPromotionRow } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import { formatDecimalText } from "@/lib/formatDecimalText";
import type { TLocale } from "@/lib/locale";
import PromotionCoupons from "./PromotionCoupons";

interface IProps {
  locale: TLocale;
  promotion: IPromotionRow;
  coupons: ICouponRow[];
  canEdit: boolean;
  isBusy: boolean;
  busyCouponId: string | null;
  onEdit: (promotion: IPromotionRow) => void;
  onToggle: (promotion: IPromotionRow) => void;
  onDelete: (promotion: IPromotionRow) => void;
  onAddCoupon: (promotionId: string) => void;
  onEditCoupon: (coupon: ICouponRow) => void;
  onToggleCoupon: (coupon: ICouponRow) => void;
  onDeleteCoupon: (coupon: ICouponRow) => void;
}

const PromotionCard = ({
  locale,
  promotion,
  coupons,
  canEdit,
  isBusy,
  busyCouponId,
  onEdit,
  onToggle,
  onDelete,
  onAddCoupon,
  onEditCoupon,
  onToggleCoupon,
  onDeleteCoupon,
}: IProps) => {
  const t = useTranslations();
  const value = formatDecimalText(promotion.value);
  const discountText =
    promotion.shippingMode === "SET_PRICE"
      ? t("dashboard.promotions.shipping.priceLabel", { value, currency: t("common.currencyEgp") })
      : promotion.discountType === "PERCENTAGE"
      ? t("dashboard.promotions.discountPercent", { value })
      : t("dashboard.promotions.discountFixed", {
          value,
          currency: t("common.currencyEgp"),
        });
  const startsAt = formatCairoDateTime(promotion.startsAt, locale);
  const endsAt = formatCairoDateTime(promotion.endsAt, locale);
  const limits = [
    promotion.usageLimitTotal !== null
      ? t("dashboard.promotions.limitTotal", { count: promotion.usageLimitTotal })
      : null,
    promotion.usageLimitPerCustomer !== null
      ? t("dashboard.promotions.limitPerCustomer", {
          count: promotion.usageLimitPerCustomer,
        })
      : null,
  ].filter((part): part is string => Boolean(part));

  return (
    <section className="rounded-md border border-ink/10 bg-surface p-4 transition-[border-color,box-shadow,transform] duration-200 ease-out hover:border-primary/30 hover:shadow-hover motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-ink">{promotion.name}</h2>
            {promotion.shippingMode && <Badge variant="accent">{t(`dashboard.promotions.shipping.${promotion.shippingMode}`)}</Badge>}
            <Badge variant={promotion.isActive ? "outline" : "soldOut"}>
              {t(promotion.isActive ? "dashboard.promotions.active" : "dashboard.promotions.inactive")}
            </Badge>
          </div>
          {promotion.description ? (
            <p className="text-sm text-ink-soft">{promotion.description}</p>
          ) : null}
          <p className="text-sm font-semibold text-primary">{discountText}</p>
          <p className="text-xs text-ink-soft">
            {promotion.minOrderValue
              ? t("dashboard.promotions.minOrder", {
                  amount: formatDecimalText(promotion.minOrderValue),
                  currency: t("common.currencyEgp"),
                })
              : t("dashboard.promotions.noMinimum")}
            {promotion.maxDiscountAmount
              ? ` · ${t("dashboard.promotions.maxDiscount", {
                  amount: formatDecimalText(promotion.maxDiscountAmount),
                  currency: t("common.currencyEgp"),
                })}`
              : ""}
          </p>
          <p className="text-xs text-ink-soft">
            {endsAt
              ? t("dashboard.promotions.windowBoth", { start: startsAt, end: endsAt })
              : t("dashboard.promotions.windowStart", { start: startsAt })}
          </p>
          {limits.length > 0 ? (
            <p className="text-xs text-ink-soft">{limits.join(" · ")}</p>
          ) : null}
        </div>
        {canEdit ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="soft" size="sm" className="min-h-11" disabled={isBusy} onClick={() => onEdit(promotion)}>
              {t("dashboard.promotions.edit")}
            </Button>
            <Button variant="ghost" size="sm" className="min-h-11" disabled={isBusy} onClick={() => onToggle(promotion)}>
              {t(promotion.isActive ? "dashboard.promotions.disable" : "dashboard.promotions.enable")}
            </Button>
            <Button variant="ghost" size="sm" className="min-h-11 text-danger" disabled={isBusy} onClick={() => onDelete(promotion)}>
              {t("dashboard.promotions.delete")}
            </Button>
          </div>
        ) : null}
      </div>
      <PromotionCoupons
        locale={locale}
        coupons={coupons}
        canEdit={canEdit}
        busyCouponId={busyCouponId}
        onAdd={() => onAddCoupon(promotion.id)}
        onEdit={onEditCoupon}
        onToggle={onToggleCoupon}
        onDelete={onDeleteCoupon}
      />
    </section>
  );
};

export default PromotionCard;
