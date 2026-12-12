"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { StoreImage } from "@/components/shared/StoreImage";
import { Button, buttonVariants } from "@/components/ui/Button";
import type { IOnlinePaymentInstructions } from "@/interface/onlinePayment";
import CheckoutFocusSection from "./CheckoutFocusSection";
import CopyPaymentDestination from "./CopyPaymentDestination";
import PaymentProofForm from "./PaymentProofForm";

interface IProps {
  instructions: IOnlinePaymentInstructions;
  amount: string;
  currency: string;
}

const OnlinePaymentInstructions = ({ instructions, amount, currency }: IProps) => {
  const t = useTranslations("onlinePayment");
  const [showProof, setShowProof] = useState(false);
  const { channel, destination, link, qr, label, beneficiary } = instructions;

  return (
    <>
      <CheckoutFocusSection id="online-payment-instructions" className="space-y-4">
        <div>
          <h2 className="font-display text-xl text-ink">{label ?? t(`channels.${channel}`)}</h2>
          <p className="text-sm text-ink-soft">{t("transferHint")}</p>
        </div>
        <p className="font-semibold text-ink">{t("amountToTransfer")}: <bdi dir="ltr">{amount}</bdi> {currency}</p>
        {beneficiary ? <p className="text-sm text-ink-soft">{t("beneficiary")}: <bdi>{beneficiary}</bdi></p> : null}
        <CopyPaymentDestination destination={destination} />
        {link ? <a href={link} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "soft" })}>{t("openLink")}</a> : null}
        {qr ? <div className="relative size-40 overflow-hidden rounded-sm bg-paper">
          <StoreImage src={qr} alt={t("qrAlt")} sizes="160px" className="object-contain" fallbackLabel={t("qrUnavailable")} />
        </div> : null}
        {!showProof ? <Button onClick={() => setShowProof(true)}>{t("transferred")}</Button> : null}
      </CheckoutFocusSection>
      {showProof ? <PaymentProofForm /> : null}
    </>
  );
};

export default OnlinePaymentInstructions;
