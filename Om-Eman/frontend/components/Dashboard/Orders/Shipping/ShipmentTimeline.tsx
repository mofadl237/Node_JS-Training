import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { IShipmentStatusHistoryEntry } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";

interface IProps {
  locale: TLocale;
  entries: readonly IShipmentStatusHistoryEntry[];
}

const ShipmentTimeline = async ({ entries, locale }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.orders" });
  return (
    <div className="space-y-2">
      <p className="font-semibold text-ink">{t("shipments.history")}</p>
      {entries.length === 0 ? (
        <p className="text-xs text-ink-soft">{t("shipments.historyEmpty")}</p>
      ) : (
        <ol className="space-y-2 border-s-2 border-ink/10 ps-3 text-xs text-ink-soft">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {entry.fromStatus ? (
                <>
                  <span>{t(`shipmentStatus.${entry.fromStatus}`)}</span>
                  <ArrowRight aria-hidden="true" className="size-3 rtl:rotate-180" />
                </>
              ) : null}
              <span className="font-semibold text-ink">{t(`shipmentStatus.${entry.toStatus}`)}</span>
              <time dateTime={entry.createdAt}>{formatCairoDateTime(entry.createdAt, locale)}</time>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default ShipmentTimeline;
