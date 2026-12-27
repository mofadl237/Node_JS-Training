"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Dialog from "@/components/ui/Dialog";
import { BRAND_ASSETS } from "@/lib/brandAssets";
import { useSendCampaignMutation } from "@/store/dashboardCampaignEndpoints";
import { campaignSchema } from "@/validation/adminCampaign";
import { FIELD, PANEL, TITLE } from "../Operations/styles";

interface IProps { count: number; enabled: boolean; refresh: () => void }

const CampaignEditor = ({ count, enabled, refresh }: IProps) => {
  const t = useTranslations("dashboard.operations.campaigns");
  const [draft, setDraft] = useState({ subject: t("exampleSubject"), heading: t("exampleHeading"), body: t("exampleBody"),
    buttonLabel: t("exampleButton"), path: "/ar/products", personalized: false });
  const [send, { isLoading, reset, isSuccess }] = useSendCampaignMutation();
  const [error, setError] = useState("");
  const key = useRef("");
  const disabled = !count || !enabled || isLoading || isSuccess;
  const update = (fields: Partial<typeof draft>) => {
    key.current = "";
    reset();
    setError("");
    setDraft((previous) => ({ ...previous, ...fields }));
  };
  const submit = async () => {
    if (disabled) return false;
    key.current ||= crypto.randomUUID();
    const parsed = campaignSchema.safeParse({ ...draft, id: key.current });
    if (!parsed.success) { setError(t("invalid")); return false; }
    const result = await send(parsed.data);
    if (result.error) { setError(t("error")); return false; }
    toast.success(t("queued"));
    refresh();
    return true;
  };
  return (
    <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
      <section className={PANEL}>
        <h2 className={TITLE}>{t("compose")}</h2>
        {(["subject", "heading", "body", "buttonLabel", "path"] as const).map((key) => (
          <label className={FIELD} key={key}>{t(key)}
            {key === "body" ? <textarea value={draft.body} onChange={(event) => update({ body: event.target.value })}
              maxLength={3000} rows={6} dir="auto" className="rounded-md border border-ink/15 bg-paper p-3 font-normal leading-7 focus:outline-primary" />
              : <Input disabled={isLoading} dir={key === "path" ? "ltr" : "auto"} value={draft[key]} maxLength={key === "path" ? 1000 : key === "buttonLabel" ? 60 : 120}
                onChange={(event) => update({ [key]: event.target.value })} />}
          </label>
        ))}
        <label className="flex cursor-pointer items-start gap-2 text-sm leading-6">
          <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" checked={draft.personalized}
            onChange={(event) => update({ personalized: event.target.checked })} />{t("personalized")}
        </label>
        <Dialog title={t("confirmTitle")} body={t("confirmBody", { count, subject: draft.subject })}
          confirmLabel={t("send")} cancelLabel={t("back")} isBusy={isLoading} isConfirmDisabled={disabled}
          error={error} onConfirm={submit} onOpen={() => setError("")} trigger={(props) => (
            <Button {...props} className="w-full" disabled={disabled}><Send className="size-4" aria-hidden />{t(isSuccess ? "queued" : "send")}</Button>
          )} />
      </section>
      <section data-theme="attar" className="min-w-0 space-y-4 rounded-lg bg-paper p-4 text-ink xl:sticky xl:top-24">
        <h2 className={TITLE}>{t("preview")}</h2>
        <div className="overflow-hidden rounded-lg bg-surface shadow-hover [overflow-wrap:anywhere]" dir="rtl">
          <div className="flex items-center gap-3 border-b-4 border-accent bg-primary p-5 text-on-primary">
            <Image unoptimized src={BRAND_ASSETS.fullLogo} alt="" width={58} height={58} className="rounded-full" />
            <b className="text-xl">{t("brand")}</b>
          </div>
          <div className="space-y-4 p-6 leading-8">
            <h3 className="text-2xl font-bold" dir="auto">{draft.heading}</h3>
            <p>{t("greeting")}</p>
            <p dir="auto" className="whitespace-pre-wrap">{draft.body}</p>
            <span className="inline-block rounded-sm bg-primary px-6 py-2 font-semibold text-on-primary">{draft.buttonLabel}</span>
            <p className="text-xs text-ink-soft">{draft.personalized ? t("unique") : draft.path}</p>
          </div>
          <p className="bg-surface-2 p-4 text-xs">{t("footer")}</p>
        </div>
      </section>
    </div>
  );
};

export default CampaignEditor;
