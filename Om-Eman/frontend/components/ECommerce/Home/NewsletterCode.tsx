"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { ClipboardPaste } from "lucide-react";
import { normalizeArabicDigits } from "@/lib/normalizeDigits";
import { Button } from "@/components/ui/Button";

interface IProps { code: string; onChange: (value: string) => void; hint: string; busy: boolean; reset: () => void }

function extractCode(text: string) {
  const normalized = normalizeArabicDigits(text);
  return normalized.match(/\b\d{6}\b/)?.[0] ?? normalized.replace(/\D/g, "").slice(0, 6);
}

export default function NewsletterCode({ code, onChange, hint, busy, reset }: IProps) {
  const t = useTranslations("home.newsletter");
  const input = useRef<HTMLInputElement>(null);
  async function paste() {
    input.current?.focus();
    try {
      const value = extractCode(await navigator.clipboard.readText());
      if (value.length === 6) onChange(value);
    } catch { input.current?.select(); }
  }
  return <div className="grid gap-2 text-sm text-ink motion-safe:animate-page-in">
    <label htmlFor="newsletter-pin" role="status">{hint}</label>
    <div className="flex items-center gap-2">
      <input ref={input} id="newsletter-pin" required dir="ltr" inputMode="numeric" autoComplete="one-time-code"
        disabled={busy} value={code} onChange={e => onChange(extractCode(e.target.value))}
        className="min-w-0 flex-1 rounded-xl border border-primary/30 bg-paper p-3 text-center text-lg font-bold tracking-widest" />
      <Button type="button" variant="soft" disabled={busy} onClick={paste}><ClipboardPaste className="size-4" />{t("paste")}</Button>
    </div>
    <button type="button" disabled={busy} onClick={reset}>{t("back")}</button>
  </div>;
}
