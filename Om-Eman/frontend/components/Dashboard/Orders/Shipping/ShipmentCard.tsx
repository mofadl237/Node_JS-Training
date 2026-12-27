import { getTranslations } from "next-intl/server";
import type { IShipmentView, TShipmentStatus } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import OrderDetailFields from "../OrderDetailFields";
import OrderMoney from "../OrderMoney";
import ShipmentStatusBadge from "../ShipmentStatusBadge";
import CodSettlementDialog from "./CodSettlementDialog";
import ShipmentStatusStepper from "./ShipmentStatusStepper";
import ShipmentTimeline from "./ShipmentTimeline";
import ShipmentCostDialog from "./ShipmentCostDialog";

interface IProps {
  locale: TLocale;
  shipment: IShipmentView;
  nextStatuses: readonly TShipmentStatus[];
  canSettle: boolean;
  canEditCost: boolean;
}

const ShipmentCard = async ({ locale, shipment, nextStatuses, canSettle, canEditCost }: IProps) => {
  const t = await getTranslations({ locale });
  const missing = t("dashboard.orders.notAvailable");
  const currency = t("common.currencyEgp");
  const money = (amount: string | null) => <OrderMoney amount={amount} currency={currency} fallback={missing} />;
  const time = (value: string | null) => value ? formatCairoDateTime(value, locale) : missing;
  const { etaMinDays: min, etaMaxDays: max } = shipment;
  const eta = min === null
    ? max === null ? missing : t("dashboard.orders.shipments.etaUpTo", { days: max })
    : max === null ? t("dashboard.orders.shipments.etaFrom", { days: min })
      : min === max ? t("dashboard.orders.shipments.etaSame", { days: min })
        : t("dashboard.orders.shipments.etaDays", { min, max });

  return (
    <li className="dashboard-lift-card space-y-4 rounded-sm border border-ink/10 p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs text-ink-soft">{t("dashboard.orders.shipments.number")}</p>
          <p className="font-display text-lg text-ink"><bdi dir="ltr">{shipment.shipmentNumber}</bdi></p>
        </div>
        <ShipmentStatusBadge animateChanges status={shipment.status} label={t(`dashboard.orders.shipmentStatus.${shipment.status}`)} />
      </div>
      <OrderDetailFields fields={[
        { label: t("dashboard.orders.shipments.carrierId"), value: shipment.carrierId, dir: "ltr" },
        { label: t("dashboard.orders.shipments.tracking"), value: shipment.trackingNumber ?? missing, dir: "ltr" },
        { label: t("dashboard.orders.shipments.eta"), value: eta },
        { label: t("dashboard.orders.shipments.createdAt"), value: time(shipment.createdAt) },
        { label: t("dashboard.orders.shipments.shippedAt"), value: time(shipment.shippedAt) },
        { label: t("dashboard.orders.shipments.deliveredAt"), value: time(shipment.deliveredAt) },
        { label: t("dashboard.orders.shipments.expectedCost"), value: money(shipment.expectedCost) },
        { label: t("dashboard.orders.shipments.actualCost"), value: money(shipment.actualCost) },
        { label: t("dashboard.orders.shipments.codAmount"), value: money(shipment.codAmount) },
        { label: t("dashboard.orders.shipments.codCollected"), value: money(shipment.codCollected) },
        ...(shipment.codSettledAt ? [
          { label: t("dashboard.orders.shipments.codSettledAt"), value: time(shipment.codSettledAt) },
          { label: t("dashboard.orders.shipments.settlementReference"), value: shipment.codSettlementReference ?? missing, dir: "ltr" as const },
        ] : []),
      ]} />
      {shipment.notes ? <p className="break-words text-ink-soft">{shipment.notes}</p> : null}
      {canEditCost && <ShipmentCostDialog id={shipment.id} cost={shipment.actualCost ?? shipment.expectedCost ?? ""} />}
      <ShipmentTimeline entries={shipment.statusHistory} locale={locale} />
      {nextStatuses.length ? <ShipmentStatusStepper shipmentId={shipment.id} nextStatuses={nextStatuses} /> : null}
      {canSettle && shipment.codAmount !== null ? (
        <CodSettlementDialog shipmentId={shipment.id} amount={shipment.codAmount} />
      ) : null}
    </li>
  );
};

export default ShipmentCard;
