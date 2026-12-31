"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import CheckoutAddressMainFields from "@/components/ECommerce/Checkout/CheckoutAddressMainFields";
import CheckoutAddressRecipientFields from "./CheckoutAddressRecipientFields";
import { Skeleton } from "@/components/ui/Skeleton";
import { useCustomerAuth } from "@/hooks/useCustomerAuth";
import CheckoutAddresses from "./CheckoutAddresses";
import CheckoutEmail from "./CheckoutEmail";
import CheckoutAddressOptionalFields from "@/components/ECommerce/Checkout/CheckoutAddressOptionalFields";
import CheckoutFocusSection from "@/components/ECommerce/Checkout/CheckoutFocusSection";
import type { TCheckoutForm } from "@/validation/checkout";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
}

const CheckoutAddressForm = ({ form }: IProps) => {
  const t = useTranslations();
  const { status, customer } = useCustomerAuth();

  return (
    <CheckoutFocusSection id="checkout-address" className="space-y-4">
      <h2 className="font-display text-xl text-ink">{t("checkout.addressTitle")}</h2>
      {status === "loading" ? <Skeleton className="h-36 rounded-2xl" /> : status === "authenticated" && customer ? (
        <CheckoutAddresses key={customer.id} customer={customer} form={form} />
      ) : <div className="grid gap-4 sm:grid-cols-2">
        <CheckoutAddressRecipientFields form={form} />
        <CheckoutAddressMainFields form={form} />
        <CheckoutAddressOptionalFields form={form} />
        <CheckoutEmail form={form} customer={null} />
      </div>}
    </CheckoutFocusSection>
  );
};

export default CheckoutAddressForm;
