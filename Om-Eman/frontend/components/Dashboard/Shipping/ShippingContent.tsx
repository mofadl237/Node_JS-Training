"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { useCouponActions } from "@/hooks/useCouponActions";
import { usePromotionActions } from "@/hooks/usePromotionActions";
import { useShippingTariffActions } from "@/hooks/useShippingTariffActions";
import type { ICouponRow, IPromotionRow, IShippingCarrierRow, IShippingTariffRow } from "@/interface";
import type { TLocale } from "@/lib/locale";
import CouponDialog from "../Promotions/CouponDialog";
import PromotionCard from "../Promotions/PromotionCard";
import PromotionDialog from "../Promotions/PromotionDialog";
import CarrierDialog from "./CarrierDialog";
import PricingPanel from "./PricingPanel";
import TariffDialog from "./TariffDialog";
import TariffsTable from "./TariffsTable";

interface IProps {
  locale: TLocale;
  canEdit: boolean;
  canEditPricing: boolean;
  carriers: IShippingCarrierRow[];
  tariffs: IShippingTariffRow[];
  promotions: IPromotionRow[];
  coupons: ICouponRow[];
}

type TDialogState =
  | { kind: "tariff"; tariff: IShippingTariffRow | null }
  | { kind: "carrier" }
  | null;
type TPromotionDialogState = { mode: "create" } | { mode: "edit"; promotion: IPromotionRow } | null;
type TCouponDialogState = { promotionId: string; coupon: ICouponRow | null } | null;

const ShippingContent = ({ locale, canEdit, canEditPricing, carriers, tariffs, promotions, coupons }: IProps) => {
  const t = useTranslations();
  const [dialog, setDialog] = useState<TDialogState>(null);
  const [promotionDialog, setPromotionDialog] = useState<TPromotionDialogState>(null);
  const [couponDialog, setCouponDialog] = useState<TCouponDialogState>(null);
  const { busyId, toggle, remove } = useShippingTariffActions();
  const promotionActions = usePromotionActions();
  const couponActions = useCouponActions();
  const shippingPromotions = useMemo(() => promotions.filter((p) => Boolean(p.shippingMode)), [promotions]);
  const byPromotion = useMemo(() => {
    const map = new Map<string, ICouponRow[]>();
    for (const coupon of coupons) {
      const list = map.get(coupon.promotionId) ?? [];
      list.push(coupon);
      map.set(coupon.promotionId, list);
    }
    return map;
  }, [coupons]);
  const hasCarrier = carriers.length > 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl text-ink">{t("dashboard.shipping.title")}</h1>
          <p className="text-ink-soft">{t("dashboard.shipping.subtitle")}</p>
          {!canEdit ? <p className="text-sm text-ink-soft">{t("dashboard.shipping.readOnly")}</p> : null}
        </div>
        {canEdit ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="soft" onClick={() => setDialog({ kind: "carrier" })}>
              {t("dashboard.shipping.addCarrier")}
            </Button>
            <Button type="button" onClick={() => setDialog({ kind: "tariff", tariff: null })} disabled={!hasCarrier}>
              <Plus className="me-2 h-4 w-4" />
              {t("dashboard.shipping.addTariff")}
            </Button>
          </div>
        ) : null}
      </header>

      <PricingPanel canEditPricing={canEditPricing} />

      <div className="border-t border-ink/10 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl text-ink">{t("dashboard.promotions.shipping.title")}</h2>
            <p className="text-sm text-ink-soft">{t("dashboard.promotions.shipping.sectionHint")}</p>
          </div>
          {canEdit ? (
            <Button type="button" variant="soft" onClick={() => setPromotionDialog({ mode: "create" })}>
              <Plus className="me-2 h-4 w-4" />
              {t("dashboard.promotions.shipping.addCoupon")}
            </Button>
          ) : null}
        </div>
        {shippingPromotions.length === 0 ? (
          <div className="mt-4">
            <EmptyState title={t("dashboard.promotions.shipping.emptyTitle")} body={t("dashboard.promotions.shipping.emptyBody")} />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {shippingPromotions.map((promotion) => (
              <PromotionCard
                key={promotion.id}
                locale={locale}
                promotion={promotion}
                coupons={byPromotion.get(promotion.id) ?? []}
                canEdit={canEdit}
                isBusy={promotionActions.busyId === promotion.id}
                busyCouponId={couponActions.busyCouponId}
                onEdit={(row) => setPromotionDialog({ mode: "edit", promotion: row })}
                onToggle={(row) => void promotionActions.toggle(row)}
                onDelete={(row) => void promotionActions.remove(row)}
                onAddCoupon={(promotionId) => setCouponDialog({ promotionId, coupon: null })}
                onEditCoupon={(coupon) => setCouponDialog({ promotionId: coupon.promotionId, coupon })}
                onToggleCoupon={(coupon) => void couponActions.toggle(coupon)}
                onDeleteCoupon={(coupon) => void couponActions.remove(coupon)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-ink/10 pt-6">
        <h2 className="font-display text-xl text-ink">{t("dashboard.shipping.carriers")}</h2>
        <ul className="my-4 flex flex-wrap gap-2">
          {carriers.map((carrier) => (
            <li key={carrier.id} className="rounded-md border border-ink/10 bg-surface px-3 py-2 text-sm">
              {carrier.name} · <bdi>{carrier.code}</bdi> · {t(carrier.isActive ? "dashboard.shipping.active" : "dashboard.shipping.inactive")}
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-soft">{t("dashboard.shipping.dialogNote")}</p>
      </div>

      {!hasCarrier ? (
        <EmptyState title={t("dashboard.shipping.noCarrierTitle")} body={t("dashboard.shipping.noCarrierBody")} />
      ) : tariffs.length === 0 ? (
        <EmptyState title={t("dashboard.shipping.emptyTitle")} body={t("dashboard.shipping.emptyBody")} />
      ) : (
        <TariffsTable
          tariffs={tariffs}
          carriers={carriers}
          canEdit={canEdit}
          busyId={busyId}
          onEdit={(tariff) => setDialog({ kind: "tariff", tariff })}
          onToggle={toggle}
          onDelete={remove}
        />
      )}

      {dialog?.kind === "carrier" ? <CarrierDialog onClose={() => setDialog(null)} /> : null}
      {dialog?.kind === "tariff" ? <TariffDialog tariff={dialog.tariff} carriers={carriers} onClose={() => setDialog(null)} /> : null}
      {promotionDialog ? (
        <PromotionDialog
          promotion={promotionDialog.mode === "edit" ? promotionDialog.promotion : null}
          onClose={() => setPromotionDialog(null)}
          shippingOnly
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

export default ShippingContent;
