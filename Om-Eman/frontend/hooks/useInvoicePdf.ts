"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

export const useInvoicePdf = (id: string, number: string, message: string) => {
  const t = useTranslations("dashboard.orders.invoice");
  const href = `/api/admin/invoices/${encodeURIComponent(id)}/pdf`;
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const prepare = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    setFile(null);
    try {
      const result = await fetch(href, { cache: "no-store", signal: AbortSignal.timeout(20000) });
      if (!result.ok || !result.headers.get("content-type")?.startsWith("application/pdf")) throw new Error();
      const blob = await result.blob();
      if ((await blob.slice(0, 5).text()) !== "%PDF-") throw new Error();
      const name = `Om-Eman-${number.replace(/[^A-Za-z0-9_-]/g, "-")}.pdf`;
      setFile(new File([blob], name, { type: "application/pdf" }));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: number, text: message });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(t("shareFailed"));
    }
  };
  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }));
  return { href, prepare, busy, failed, canShare, share };
};
