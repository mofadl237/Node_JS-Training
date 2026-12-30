"use client";

import { MailCheck, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAuthLocale } from "@/hooks/useAuthLocale";
import { formatCairoDateTime } from "@/lib/cairoTime";
import { useGetCampaignsQuery } from "@/store/dashboardCampaignEndpoints";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { PANEL, TITLE } from "../Operations/styles";
import CampaignEditor from "./CampaignEditor";

const Campaigns = () => {
  const t = useTranslations("dashboard.operations.campaigns");
  const locale = useAuthLocale() ?? "ar";
  const { data, refetch, isFetching, isError } = useGetCampaignsQuery(undefined, { pollingInterval: 15000 });
  const summary = data?.data;
  const loading = !summary && !isError;
  const ready = !!summary?.configured && !isError;
  return (
    <div className="min-w-0 space-y-5 motion-safe:animate-page-in">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/15 bg-card-2 p-5 shadow-rest">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-on-primary"><MailCheck aria-hidden /></span>
          <div aria-live="polite">
            <p className="text-sm font-semibold text-ink-soft">{t("subscriberLabel")}</p>
            {loading ? <Skeleton className="mt-1 h-9 w-20" /> : (
              <strong className="font-display text-3xl tabular-nums text-ink">{summary?.subscribers.toLocaleString(locale) ?? "—"}</strong>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {ready && <span className="rounded-full bg-surface/80 px-3 py-1 text-sm font-semibold text-primary">{t("configured")}</span>}
          <Button size="sm" variant="soft" disabled={isFetching} onClick={() => refetch()}>
            <RefreshCw className={isFetching ? "size-4 motion-safe:animate-spin" : "size-4"} aria-hidden />{t("refresh")}
          </Button>
        </div>
      </section>
      {isError && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{t("loadFailed")}</p>}
      {summary && !summary.configured && <p role="alert" className="text-danger">{t("smtp")}</p>}
      {summary?.subscribers === 0 && !isError && <p className="text-ink-soft">{t("empty")}</p>}
      <CampaignEditor count={summary?.subscribers ?? 0} enabled={ready} refresh={refetch} />
      <section className={PANEL}>
        <h2 className={TITLE}>{t("history")}</h2>
        {loading && <Skeleton className="h-16 w-full" />}
        {!summary && isError && <p className="text-sm text-ink-soft">{t("error")}</p>}
        {summary?.rows.length === 0 && <p className="text-sm text-ink-soft">{t("noHistory")}</p>}
        {summary?.rows.map((row) => (
          <article key={row.id} className="space-y-2 border-t border-ink/10 pt-4">
            <div className="flex flex-wrap justify-between gap-2"><b dir="auto">{row.subject}</b><time className="text-sm text-ink-soft" dateTime={row.at}>{formatCairoDateTime(row.at, locale)}</time></div>
            <progress className="h-2 w-full accent-primary" max={row.total} value={row.total - row.pending} aria-label={row.subject} />
            <dl className="flex flex-wrap gap-3 text-sm">
              {(["total", "sent", "pending", "failed", "skipped", "unknown"] as const).map((key) => (
                <div key={key} className="flex gap-1"><dt>{t(key)}:</dt><dd className="font-semibold tabular-nums">{row[key]}</dd></div>
              ))}
            </dl>
          </article>
        ))}
      </section>
    </div>
  );
};

export default Campaigns;
