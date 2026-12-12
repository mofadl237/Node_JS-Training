"use client";

import { Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

interface IProps {
  destination: string;
}

const CopyPaymentDestination = ({ destination }: IProps) => {
  const t = useTranslations("onlinePayment");
  const [feedback, setFeedback] = useState<"copied" | "copyFailed" | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(destination);
      setFeedback("copied");
    } catch {
      setFeedback("copyFailed");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-paper p-3">
        <bdi dir="ltr" className="select-all break-all font-semibold">{destination}</bdi>
        <Button size="sm" variant="soft" onClick={handleCopy}>
          <Copy aria-hidden="true" className="size-4" />{t("copy")}
        </Button>
      </div>
      {feedback ? <p role="status" className="text-sm text-ink-soft">{t(feedback)}</p> : null}
    </div>
  );
};

export default CopyPaymentDestination;
