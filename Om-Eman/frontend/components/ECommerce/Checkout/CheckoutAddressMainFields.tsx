"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import CheckoutAddressRecipientFields from "@/components/ECommerce/Checkout/CheckoutAddressRecipientFields";
import CheckoutField from "@/components/ECommerce/Checkout/CheckoutField";
import EgyptAddressSelector from "@/components/ECommerce/Checkout/EgyptAddressSelector";
import { Input } from "@/components/ui/Input";
import { resolveCheckoutFieldErrorKey } from "@/lib/checkoutFieldError";
import type { TCheckoutForm } from "@/validation/checkout";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
}

const CheckoutAddressMainFields = ({ form }: IProps) => {
  const t = useTranslations();
  const { register, formState } = form;
  const hasStreetError = Boolean(formState.errors.address?.street);

  return (
    <>
      <CheckoutAddressRecipientFields form={form} />
      <EgyptAddressSelector form={form} />
      <CheckoutField
        label={t("checkout.street")}
        htmlFor="checkout-street"
        className="sm:col-span-2"
        errorKey={
          hasStreetError ? resolveCheckoutFieldErrorKey("address.street") : undefined
        }
      >
        <Input
          id="checkout-street"
          autoComplete="street-address"
          hasError={hasStreetError}
          aria-invalid={hasStreetError}
          aria-describedby={hasStreetError ? "checkout-street-error" : undefined}
          {...register("address.street")}
        />
      </CheckoutField>
    </>
  );
};

export default CheckoutAddressMainFields;
