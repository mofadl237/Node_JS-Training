"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import type { IOnlinePaymentOption } from "@/interface/onlinePayment";
import type { TCheckoutForm } from "@/validation/checkout";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
  options: IOnlinePaymentOption[];
  isDisabled: boolean;
}

const OnlinePaymentChannelPicker = ({ form, options, isDisabled }: IProps) => {
  const t = useTranslations("onlinePayment");
  const hasError = Boolean(form.formState.errors.onlinePaymentMethodId);

  return (
    <fieldset className="mt-4 space-y-3" disabled={isDisabled} aria-describedby={hasError ? "payment-channel-error" : "payment-channel-hint"}>
      <legend className="font-semibold text-ink">{t("chooseChannel")}</legend>
      <p id="payment-channel-hint" className="text-sm text-ink-soft">{t("channelHint")}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map(({ id, channel, label }) => (
          <label key={id} className="flex items-center gap-2 rounded-md bg-paper p-3 text-ink">
            <input type="radio" value={id} className="size-4 shrink-0 accent-primary"
              {...form.register("onlinePaymentMethodId")} />
            <span className="min-w-0 break-words">
              {label}<span className="block text-xs text-ink-soft">{t(`channels.${channel}`)}</span>
            </span>
          </label>
        ))}
      </div>
      {hasError ? <p id="payment-channel-error" role="alert" className="text-sm text-danger">{t("channelRequired")}</p> : null}
    </fieldset>
  );
};

export default OnlinePaymentChannelPicker;
