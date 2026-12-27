"use client";

import { useRef } from "react";
import { Copy, TicketPercent } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";

interface IProps { code: string; name: string; ring: () => void }

const GiftReward = ({ code, name, ring }: IProps) => {
  const t = useTranslations("gift.reward");
  const field = useRef<HTMLInputElement>(null);
  const copy = async () => {
    ring();
    try { await navigator.clipboard.writeText(code); toast.success(t("copied")); }
    catch { field.current?.focus(); field.current?.select(); toast.info(t("manual")); }
  };

  return (
    <section className="gift-rise relative overflow-hidden rounded-lg border border-dashed border-accent bg-card-1 p-5 text-center shadow-rest">
      <TicketPercent aria-hidden className="mx-auto mb-2 size-9 text-primary" />
      <h2 className="font-display text-2xl font-bold">{name ? t("personal", { name }) : t("title")}</h2>
      <p className="mt-2 leading-7 text-ink-soft">{t("details")}</p>
      <div className="mx-auto mt-4 flex max-w-md flex-wrap items-center justify-center gap-2 rounded-md bg-surface p-2">
        <input dir="ltr" readOnly ref={field} aria-label={t("title")} value={code} className="h-11 min-w-0 grow select-all bg-transparent text-center font-semibold text-primary" />
        <Button onClick={copy} className="px-4"><Copy aria-hidden className="size-4" />{t("copy")}</Button>
      </div>
    </section>
  );
};

export default GiftReward;
