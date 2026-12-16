"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { useShippingTariffActions } from "@/hooks/useShippingTariffActions";
import type { IShippingCarrierRow, IShippingTariffRow } from "@/interface";
import CarrierDialog from "./CarrierDialog";
import PricingPanel from "./PricingPanel";
import TariffDialog from "./TariffDialog";
import TariffsTable from "./TariffsTable";

interface IProps {
  canEdit: boolean;
  canEditPricing: boolean;
  carriers: IShippingCarrierRow[];
  tariffs: IShippingTariffRow[];
}

type TDialogState =
  | { kind: "tariff"; tariff: IShippingTariffRow | null }
  | { kind: "carrier" }
  | null;

const ShippingContent = ({ canEdit, canEditPricing, carriers, tariffs }: IProps) => {
  const t = useTranslations();
  const [dialog, setDialog] = useState<TDialogState>(null);
  const { busyId, toggle, remove } = useShippingTariffActions();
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
        <EmptyState
          title={t("dashboard.shipping.noCarrierTitle")}
          body={t("dashboard.shipping.noCarrierBody")}
        />
      ) : tariffs.length === 0 ? (
        <EmptyState
          title={t("dashboard.shipping.emptyTitle")}
          body={t("dashboard.shipping.emptyBody")}
        />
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
      {dialog?.kind === "tariff" ? (
        <TariffDialog
          tariff={dialog.tariff}
          carriers={carriers}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </div>
  );
};

export default ShippingContent;
