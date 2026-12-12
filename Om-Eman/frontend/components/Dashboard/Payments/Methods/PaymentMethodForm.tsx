"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { FormSelect } from "@/components/Dashboard/Products/Form/FormSelect";
import { useSignedImageUpload } from "@/hooks/useSignedImageUpload";
import type { IOnlinePaymentDestination } from "@/interface/onlinePayment";
import { onlinePaymentDestinationSchema } from "@/validation/onlinePayment";
import PaymentDestinationField from "./PaymentDestinationField";
import PaymentQrField from "./PaymentQrField";

interface IProps {
  initialMethod: IOnlinePaymentDestination;
  isSaving: boolean;
  onSave: (method: IOnlinePaymentDestination) => Promise<boolean>;
  onCancel: () => void;
}

const optionalText = { setValueAs: (value: string | null) => value?.trim() || null };
const channelOptions = ["BANK_TRANSFER", "INSTAPAY", "WALLET"] as const;

const PaymentMethodForm = ({ initialMethod, isSaving, onSave, onCancel }: IProps) => {
  const t = useTranslations("dashboard.paymentDestinations");
  const tChannel = useTranslations("onlinePayment.channels");
  const { register, control, handleSubmit, formState: { errors }, setValue } = useForm<IOnlinePaymentDestination>({
    resolver: zodResolver(onlinePaymentDestinationSchema),
    defaultValues: { ...initialMethod, channel: initialMethod.channel === "VODAFONE_CASH" ? "WALLET" : initialMethod.channel },
  });
  const qr = useWatch({ control, name: "qr" });
  const { upload, isUploading, error } = useSignedImageUpload({
    kind: "payment-qr", onUploaded: (url) => setValue("qr", url, { shouldValidate: true }),
  });
  const isDisabled = isSaving || isUploading;
  const submit = handleSubmit(async (method) => {
    if (!isDisabled) await onSave(method);
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-md border border-ink/10 bg-surface p-4">
      <h2 className="font-display text-xl">{t(initialMethod.label ? "edit" : "add")}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="payment-method-channel" className="block text-sm font-semibold">{t("channel")}</label>
          <FormSelect id="payment-method-channel" disabled={isDisabled} {...register("channel")}>
            {channelOptions.map((channel) => <option key={channel} value={channel}>{tChannel(channel)}</option>)}
          </FormSelect>
        </div>
        <PaymentDestinationField label={t("label")} field={register("label")} isDisabled={isDisabled} error={errors.label ? t("invalidLabel") : undefined} />
        <PaymentDestinationField label={t("destination")} field={register("destination")} ltr isDisabled={isDisabled}
          error={errors.destination ? t("invalidDestination") : undefined} />
        <PaymentDestinationField label={t("beneficiary")} field={register("beneficiary", optionalText)} isDisabled={isDisabled}
          error={errors.beneficiary ? t("invalidLabel") : undefined} />
        <PaymentDestinationField label={t("link")} field={register("link", optionalText)} ltr isDisabled={isDisabled} error={errors.link ? t("invalidUrl") : undefined} />
        <PaymentQrField field={register("qr", optionalText)} qr={qr} error={errors.qr ? t("invalidUrl") : undefined}
          uploadError={error} isDisabled={isDisabled} isUploading={isUploading} onUpload={upload} />
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" disabled={isDisabled} className="size-4 accent-primary" {...register("enabled")} />{t("enable")}
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isDisabled} isLoading={isSaving}>{t("save")}</Button>
        <Button variant="soft" disabled={isDisabled} onClick={onCancel}>{t("cancel")}</Button>
      </div>
    </form>
  );
};

export default PaymentMethodForm;
