"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import CheckoutAddressMainFields from "@/components/ECommerce/Checkout/CheckoutAddressMainFields";
import CheckoutAddressOptionalFields from "@/components/ECommerce/Checkout/CheckoutAddressOptionalFields";
import CheckoutFocusSection from "@/components/ECommerce/Checkout/CheckoutFocusSection";
import type { TCheckoutForm } from "@/validation/checkout";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
}

const CheckoutAddressForm = ({ form }: IProps) => {
  const t = useTranslations();

  return (
    <CheckoutFocusSection id="checkout-address" className="space-y-4">
      <h2 className="font-display text-xl text-ink">{t("checkout.addressTitle")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <CheckoutAddressMainFields form={form} />
        <CheckoutAddressOptionalFields form={form} />
      </div>
    </CheckoutFocusSection>
  );
};

export default CheckoutAddressForm;
