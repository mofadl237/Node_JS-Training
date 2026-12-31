"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import CheckoutField from "@/components/ECommerce/Checkout/CheckoutField";
import { Input } from "@/components/ui/Input";
import { resolveCheckoutFieldErrorKey } from "@/lib/checkoutFieldError";
import type { TCheckoutForm } from "@/validation/checkout";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
  showName?: boolean;
  showPhone?: boolean;
}

const CheckoutAddressRecipientFields = ({ form, showName = true, showPhone = true }: IProps) => {
  const t = useTranslations();
  const { register, formState } = form;
  const { errors } = formState;

  return (
    <>
      {showName && <CheckoutField
        label={t("checkout.recipientName")}
        htmlFor="checkout-recipient"
        errorKey={errors.recipientName ? resolveCheckoutFieldErrorKey("recipientName") : undefined}
      >
        <Input
          id="checkout-recipient"
          autoComplete="name"
          hasError={Boolean(errors.recipientName)}
          aria-invalid={Boolean(errors.recipientName)}
          aria-describedby={errors.recipientName ? "checkout-recipient-error" : undefined}
          {...register("recipientName")}
        />
      </CheckoutField>}

      {showPhone && <CheckoutField
        label={t("checkout.phone")}
        htmlFor="checkout-phone"
        errorKey={errors.phone ? resolveCheckoutFieldErrorKey("phone") : undefined}
      >
        <Input
          id="checkout-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          hasError={Boolean(errors.phone)}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
          {...register("phone")}
        />
      </CheckoutField>}
    </>
  );
};

export default memo(CheckoutAddressRecipientFields);
