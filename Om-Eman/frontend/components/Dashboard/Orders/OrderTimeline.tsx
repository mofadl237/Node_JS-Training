import { getTranslations } from "next-intl/server";
import { Stagger } from "@/components/Animation/Stagger";
import { StaggerItem } from "@/components/Animation/StaggerItem";
import type { IOrderStatusHistoryEntry, TOrderStatus } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import OrderSectionCard from "./OrderSectionCard";
import OrderTimelineStep from "./OrderTimelineStep";

interface IProps {
  locale: TLocale;
  entries: IOrderStatusHistoryEntry[];
  currentStatus: TOrderStatus;
}

const ANIMATED_STEP_LIMIT = 8;

const OrderTimeline = async ({ locale, entries, currentStatus }: IProps) => {
  const [t, tRoot] = await Promise.all([
    getTranslations({ locale, namespace: "dashboard.orders" }),
    getTranslations({ locale }),
  ]);

  return (
    <OrderSectionCard title={t("sections.timeline")}>
      {entries.length === 0 ? (
        <p className="text-sm text-ink-soft">{t("detail.noStatusHistory")}</p>
      ) : (
        <Stagger as="ol" className="space-y-4">
          {entries.map((entry, index) => {
            const isLast = index === entries.length - 1;
            const isCurrent = isLast && entry.toStatus === currentStatus;
            const content = (
              <OrderTimelineStep fromLabel={entry.fromStatus ? tRoot(`track.status.${entry.fromStatus}`) : null}
                toLabel={tRoot(`track.status.${entry.toStatus}`)} currentLabel={isCurrent ? t("detail.currentStatus") : undefined}
                timestamp={entry.createdAt} formattedTime={formatCairoDateTime(entry.createdAt, locale)}
                notes={entry.notes} hasConnector={!isLast} />
            );

            return index < ANIMATED_STEP_LIMIT ? (
              <StaggerItem as="li" key={entry.id} preserveVisibility className="dashboard-timeline-step"
                aria-current={isCurrent ? "step" : undefined}>
                {content}
              </StaggerItem>
            ) : <li key={entry.id} aria-current={isCurrent ? "step" : undefined}>{content}</li>;
          })}
        </Stagger>
      )}
    </OrderSectionCard>
  );
};

export default OrderTimeline;
