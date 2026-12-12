"use client";

import { useTranslations } from "next-intl";
import type { UseFormRegisterReturn } from "react-hook-form";
import { StoreImage } from "@/components/shared/StoreImage";
import { Input } from "@/components/ui/Input";
import { onlinePaymentInstructionsSchema } from "@/validation/onlinePayment";
import PaymentDestinationField from "./PaymentDestinationField";

interface IProps {
  field: UseFormRegisterReturn;
  qr: string | null;
  error?: string;
  uploadError: string | null;
  isDisabled: boolean;
  isUploading: boolean;
  onUpload: (file: File) => Promise<void>;
}

const PaymentQrField = ({ field, qr, error, uploadError, isDisabled, isUploading, onUpload }: IProps) => {
  const t = useTranslations();
  const preview = qr && onlinePaymentInstructionsSchema.shape.qr.safeParse(qr).success ? qr : null;
  return (
    <div className="space-y-2">
      <PaymentDestinationField label={t("dashboard.paymentDestinations.qr")} field={field} ltr error={error} isDisabled={isDisabled} />
      <label className="block text-sm font-semibold" htmlFor="payment-qr-file">{t("dashboard.paymentDestinations.uploadQr")}</label>
      <Input id="payment-qr-file" type="file" accept="image/jpeg,image/png,image/webp" className="w-full"
        disabled={isDisabled} onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) void onUpload(file);
          event.currentTarget.value = "";
        }} />
      {isUploading ? <p role="status" className="text-sm text-ink-soft">{t("dashboard.paymentDestinations.uploading")}</p> : null}
      {uploadError ? <p role="alert" className="text-sm text-danger">{t(uploadError)}</p> : null}
      {preview && !error ? <div className="relative size-24 overflow-hidden rounded-sm bg-paper">
        <StoreImage key={preview} src={preview} alt={t("onlinePayment.qrAlt")} sizes="96px" className="object-contain" />
      </div> : null}
    </div>
  );
};

export default PaymentQrField;
