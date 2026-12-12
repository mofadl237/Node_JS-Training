"use client";

import { useTranslations } from "next-intl";
import { StoreImage } from "@/components/shared/StoreImage";
import { Button } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";

interface IProps {
  imageUrl: string | null;
}

const PaymentProofViewer = ({ imageUrl }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.payments");

  // 3- render
  if (!imageUrl) return <p className="text-sm text-ink-soft">{t("proofUnavailable")}</p>;

  return (
    <Dialog size="lg" title={t("proofTitle")} body={t("proofBody")} cancelLabel={t("closeProof")}
      trigger={(props) => <Button {...props} variant="ghost">{t("viewProof")}</Button>}
    >
      <div className="relative mt-4 h-[min(60dvh,38rem)] overflow-hidden rounded-sm bg-surface-2">
        <StoreImage src={imageUrl} alt={t("proofTitle")} sizes="(max-width: 48rem) 90vw, 44rem"
          fallbackLabel={t("proofUnavailable")} className="object-contain" />
      </div>
    </Dialog>
  );
};

export default PaymentProofViewer;
