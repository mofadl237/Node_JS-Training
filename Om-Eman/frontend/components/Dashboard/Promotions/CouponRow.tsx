import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { ICouponRow } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";

interface IProps {
  locale: TLocale;
  coupon: ICouponRow;
  canEdit: boolean;
  isBusy: boolean;
  onEdit: (coupon: ICouponRow) => void;
  onToggle: (coupon: ICouponRow) => void;
  onDelete: (coupon: ICouponRow) => void;
}

const CouponRow = ({
  locale,
  coupon,
  canEdit,
  isBusy,
  onEdit,
  onToggle,
  onDelete,
}: IProps) => {
  const t = useTranslations();
  const startsAt = formatCairoDateTime(coupon.startsAt, locale);
  const endsAt = formatCairoDateTime(coupon.endsAt, locale);
  const windowText = startsAt && endsAt
    ? t("dashboard.promotions.couponWindowBoth", { start: startsAt, end: endsAt })
    : startsAt
      ? t("dashboard.promotions.windowStart", { start: startsAt })
      : endsAt
        ? t("dashboard.promotions.windowEnd", { end: endsAt })
        : t("dashboard.promotions.windowNone");
  const limitParts = [
    coupon.usageLimit !== null
      ? t("dashboard.promotions.couponLimitTotal", { count: coupon.usageLimit })
      : null,
    coupon.perCustomerLimit !== null
      ? t("dashboard.promotions.couponLimitPerCustomer", {
          count: coupon.perCustomerLimit,
        })
      : null,
  ].filter((part): part is string => Boolean(part));

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-ink/10 bg-paper p-3 transition-[border-color,box-shadow] duration-200 ease-out hover:border-primary/30 hover:shadow-rest motion-reduce:transition-none">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <code className="rounded-sm bg-surface-2 px-2 py-0.5 text-sm font-semibold text-ink" dir="ltr">
            {coupon.code}
          </code>
          <Badge variant={coupon.isActive ? "outline" : "soldOut"}>
            {t(coupon.isActive ? "dashboard.promotions.active" : "dashboard.promotions.inactive")}
          </Badge>
        </div>
        <p className="text-xs text-ink-soft">{windowText}</p>
        {limitParts.length > 0 ? (
          <p className="text-xs text-ink-soft">{limitParts.join(" · ")}</p>
        ) : null}
      </div>
      {canEdit ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" size="sm" className="min-h-11" disabled={isBusy} onClick={() => onEdit(coupon)}>
            {t("dashboard.promotions.edit")}
          </Button>
          <Button variant="ghost" size="sm" className="min-h-11" disabled={isBusy} onClick={() => onToggle(coupon)}>
            {t(coupon.isActive ? "dashboard.promotions.disable" : "dashboard.promotions.enable")}
          </Button>
          <Button variant="ghost" size="sm" className="min-h-11 text-danger" disabled={isBusy} onClick={() => onDelete(coupon)}>
            {t("dashboard.promotions.delete")}
          </Button>
        </div>
      ) : null}
    </div>
  );
};

export default CouponRow;
