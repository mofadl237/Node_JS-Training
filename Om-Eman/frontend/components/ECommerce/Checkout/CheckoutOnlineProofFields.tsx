"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import type { ICheckoutQuote } from "@/interface";
import CheckoutField from "./CheckoutField";
import OnlinePaymentInstructions from "./OnlinePaymentInstructions";

interface IProps {
  quote: ICheckoutQuote | null;
  methodId?: string;
  disabled: boolean;
  onFileChange: (file: File | null) => void;
  onReferenceChange: (value: string) => void;
}

const CheckoutOnlineProofFields = ({ quote, methodId, disabled, onFileChange, onReferenceChange }: IProps) => {
  const t = useTranslations();
  const instructions = quote?.paymentInstructions;
  if (!quote || !methodId || instructions?.id !== methodId || !quote.proofUploadSignature) return null;

  return (
    <div className="space-y-4">
      <OnlinePaymentInstructions instructions={instructions} amount={quote.grandTotal} currency={quote.currency} />
      <div className="space-y-4 rounded-md bg-surface p-4">
        <p className="text-sm font-semibold text-ink">{t("onlinePayment.proofBeforeOrder")}</p>
        <CheckoutField label={t("payment.form.fileLabel")} htmlFor="checkout-proof-file" hint={t("payment.form.fileHint")}>
          <Input id="checkout-proof-file" type="file" accept="image/jpeg,image/png,image/webp" required disabled={disabled}
            onChange={(event) => onFileChange(event.currentTarget.files?.[0] ?? null)} />
        </CheckoutField>
        <CheckoutField label={t("payment.form.referenceLabel")} htmlFor="checkout-proof-reference">
          <Input id="checkout-proof-reference" maxLength={100} disabled={disabled}
            onChange={(event) => onReferenceChange(event.currentTarget.value)} />
        </CheckoutField>
      </div>
    </div>
  );
};

export default CheckoutOnlineProofFields;
