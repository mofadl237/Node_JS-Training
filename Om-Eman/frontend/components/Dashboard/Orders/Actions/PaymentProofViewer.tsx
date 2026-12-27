"use client";

import { useTranslations } from "next-intl";
import { ZoomIn } from "lucide-react";
import { StoreImage } from "@/components/shared/StoreImage";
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
      trigger={(props) => (
        <button type="button" {...props} className="group my-3 block w-full cursor-zoom-in overflow-hidden rounded-md border border-primary/20 bg-paper text-primary transition-shadow hover:shadow-hover focus-visible:outline-primary">
          <span className="relative block h-52 overflow-hidden sm:h-64">
            <StoreImage src={imageUrl} alt={t("proofTitle")} sizes="(min-width: 1024px) 520px, 95vw"
              fallbackLabel={t("proofUnavailable")} className="object-contain transition-transform duration-300 motion-safe:group-hover:scale-[1.03]" />
          </span>
          <span className="flex min-h-11 items-center justify-center gap-2 bg-primary/10 font-semibold"><ZoomIn className="size-4" aria-hidden />{t("viewProof")}</span>
        </button>
      )}
    >
      <div className="relative mt-4 h-[min(60dvh,38rem)] overflow-hidden rounded-sm bg-surface-2">
        <StoreImage src={imageUrl} alt={t("proofTitle")} sizes="(max-width: 48rem) 90vw, 44rem"
          fallbackLabel={t("proofUnavailable")} className="object-contain" />
      </div>
    </Dialog>
  );
};

export default PaymentProofViewer;
