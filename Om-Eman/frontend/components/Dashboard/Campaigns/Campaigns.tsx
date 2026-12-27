"use client";

import { Mails, RefreshCw } from "lucide-react";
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
  if (!summary && !isError) return <Skeleton className="h-96" />;
  if (!summary) return <Button onClick={() => refetch()}>{t("refresh")}</Button>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-card-2 p-4">
        <b className="flex items-center gap-2"><Mails aria-hidden className="text-primary" />{t("audience", { count: summary.subscribers })}</b>
        <Button size="sm" variant="soft" disabled={isFetching} onClick={() => refetch()}>
          <RefreshCw className="size-4" aria-hidden />{t("refresh")}
        </Button>
      </div>
      {!summary.configured && <p role="alert" className="text-danger">{t("smtp")}</p>}
      {!summary.subscribers && <p className="text-ink-soft">{t("empty")}</p>}
      {isError && <p role="alert">{t("error")}</p>}
      <CampaignEditor count={summary.subscribers} enabled={summary.configured && !isError} refresh={refetch} />
      <section className={PANEL}>
        <h2 className={TITLE}>{t("history")}</h2>
        {!summary.rows.length && <p className="text-sm text-ink-soft">{t("noHistory")}</p>}
        {summary.rows.map((row) => (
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
