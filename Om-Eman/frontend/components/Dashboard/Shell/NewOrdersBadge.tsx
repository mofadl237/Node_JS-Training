"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useGetNewOrdersQuery } from "@/store/dashboardOverviewEndpoints";
import { cn } from "@/lib/utils";

const playOrderAlert = () => {
  try {
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const start = ctx.currentTime + 0.01;
    [880, 1174.66, 1567.98].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(hz, start + i * 0.13);
      gain.gain.setValueAtTime(0.0001, start + i * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.6, start + i * 0.13 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + i * 0.13 + 0.42);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start + i * 0.13);
      osc.stop(start + i * 0.13 + 0.43);
    });
    window.setTimeout(() => { void ctx.close().catch(() => undefined); }, 1800);
  } catch {
    return;
  }
};

const NewOrdersBadge = ({ collapsed = false }: { collapsed?: boolean }) => {
  const t = useTranslations("dashboard.overview");
  const { data, isError } = useGetNewOrdersQuery(undefined, { pollingInterval: 30000 });
  const count = data?.data.count;
  const prev = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (typeof count !== "number") return;
    if (prev.current !== undefined && count > prev.current) playOrderAlert();
    prev.current = count;
  }, [count]);
  if (!count || isError) return null;
  return (
    <span key={count} role="status" className={cn(
      "animate-fade-up inline-grid h-6 min-w-6 place-items-center rounded-full bg-danger px-1.5 text-xs font-bold text-[light-dark(var(--color-surface),var(--color-paper))] tabular-nums shadow-rest ring-2 ring-surface",
      collapsed && "absolute -top-1 -end-1",
    )}>
      <span className="sr-only">{t("newOrders")}: </span>{count}
    </span>
  );
};

export default NewOrdersBadge;
