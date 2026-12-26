import { Check, CircleAlert, ClipboardCheck, House, MapPin, Package, Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import { currentOrderStage } from "@/lib/accountOrders";
import { trackEtaMessage } from "@/lib/trackFormat";
import { cn } from "@/lib/utils";
import type { TAccountOrder } from "@/validation/accountOrders";

interface IProps {
  order: TAccountOrder;
}

const Steps = [
  { label: "placed", icon: ClipboardCheck },
  { label: "packing", icon: Package },
  { label: "shipped", icon: Truck },
  { label: "courier", icon: MapPin },
  { label: "delivered", icon: House },
] as const;

const OrderProgress = ({ order }: IProps) => {
  // 1- state
  const t = useTranslations();
  const { shipment, status } = order;
  const stage = currentOrderStage(order);
  const failed = status === "FAILED_DELIVERY";
  const issue = failed || stage === "SHIPMENT_CANCELED";
  const step = failed || stage === "SHIPMENT_OUT_FOR_DELIVERY" ? 3
    : status === "SHIPPED" ? 2 : status === "PREPARING" ? 1 : 0;
  const showCarrier = shipment && shipment.status !== "CANCELED";
  const eta = shipment ? trackEtaMessage(shipment.etaMinDays, shipment.etaMaxDays) : null;
  const StageIcon = issue ? CircleAlert : Steps[step].icon;

  // 3- render
  return (
    <div className={cn(
      "relative isolate overflow-hidden rounded-md bg-linear-to-br from-card-1 via-surface-2 to-glow/10 p-4 sm:p-5",
      issue && "from-danger/10 via-surface-2 to-card-3",
    )}>
      <StageIcon aria-hidden className="absolute -end-4 -top-5 -z-10 size-36 -rotate-12 text-primary/10 rtl:-scale-x-100" />
      <div key={stage} aria-live="polite" className="animate-fade-up space-y-1">
        <p className={cn("font-display text-xl font-bold text-primary sm:text-2xl", issue && "text-danger")}>
          {t(`account.orders.stage.${stage}`)}
        </p>
        <p className="max-w-lg text-sm leading-relaxed">{t(`account.orders.hint.${stage}`)}</p>
      </div>
      <ol className="relative mt-5 grid grid-cols-5" aria-label={t("account.orders.journey")}>
        {Steps.map(({ icon: Icon, label }, index) => {
          const Marker = index < step ? Check : index === step && issue ? CircleAlert : Icon;
          return (
            <li key={label} aria-current={index === step ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
              {index > 0 && (
                <span aria-hidden className="absolute -start-1/2 top-4 h-0.5 w-full bg-ink/10 sm:top-5">
                  <span className={cn("block size-full origin-left bg-primary transition-transform duration-700 motion-reduce:transition-none rtl:origin-right", index > step && "scale-x-0")} />
                </span>
              )}
              <span className={cn(
                "relative grid size-8 place-items-center rounded-full bg-surface text-ink-soft shadow-rest sm:size-10",
                index <= step && "bg-primary text-on-primary",
                index === step && "ring-4 ring-primary/20",
                index === step && issue && "bg-danger text-surface ring-danger/20",
              )}>
                <Marker aria-hidden className="size-4 sm:size-5" />
              </span>
              <span className={cn("text-xs sm:text-sm", index === step ? "font-bold" : "text-ink-soft")}>
                {t(`account.orders.steps.${label}`)}
              </span>
            </li>
          );
        })}
      </ol>
      {showCarrier && (
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink/10 pt-3 text-sm [overflow-wrap:anywhere]">
          <span>{t("account.orders.carrier")}: <bdi className="font-semibold">{shipment.carrier}</bdi></span>
          {shipment.trackingNumber && <span>{t("account.orders.tracking")}: <bdi className="select-all font-semibold">{shipment.trackingNumber}</bdi></span>}
          {!failed && eta?.values && <span>{t("track.eta.title")}: {t(eta.key, { ...eta.values })}</span>}
        </div>
      )}
    </div>
  );
};

export default OrderProgress;
