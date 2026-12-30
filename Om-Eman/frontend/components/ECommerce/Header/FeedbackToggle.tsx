"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import { feedback, primeSound, readMute, setMute } from "@/lib/storeFeedback";

export default function FeedbackToggle() {
  const t = useTranslations("common");
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    const sync = () => setMuted(readMute());
    const click = (event: MouseEvent) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      primeSound();
      const button = event.target.closest("button:not(:disabled), [role='button']");
      if (button && !button.matches("[data-sound-toggle], [type='submit']") && !button.closest("#checkout-payment")) feedback("tap");
    };
    const timer = window.setTimeout(sync, 0);
    document.addEventListener("click", click, true);
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", click, true);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const label = t(muted ? "enableFeedback" : "muteFeedback");
  const Icon = muted ? VolumeX : Volume2;
  return <button type="button" data-sound-toggle title={label} aria-label={label}
    className="grid size-10 place-items-center rounded-full text-ink transition hover:bg-primary/10 active:scale-95"
    onClick={() => {
      setMute(!muted);
      setMuted(!muted);
      if (muted) { primeSound(); feedback("payment"); }
    }}><Icon aria-hidden className="size-5" /></button>;
}
