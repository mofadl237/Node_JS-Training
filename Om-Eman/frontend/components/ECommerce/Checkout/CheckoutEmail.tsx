"use client";

import { useTranslations } from "next-intl";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import type { IStoreCustomer } from "@/interface/customerAuth";
import type { TCheckoutForm } from "@/validation/checkout";
import CheckoutField from "./CheckoutField";

interface IProps { form: UseFormReturn<TCheckoutForm>; customer: IStoreCustomer | null }

export default function CheckoutEmail({ form, customer }: IProps) {
  const t = useTranslations("checkout");
  const email = useWatch({ control: form.control, name: "email" });
  const invalid = Boolean(form.formState.errors.email);
  return <div className="grid gap-3 sm:col-span-2">
    {customer?.email ? <p className="break-words rounded-xl bg-primary/5 p-3 text-sm">
      {t("receiptTo")} <bdi className="font-semibold">{customer.email}</bdi>
    </p> : <CheckoutField label={t("receiptEmail")} htmlFor="checkout-email" errorKey={invalid ? "checkout.invalidEmail" : undefined}>
      <Input id="checkout-email" dir="ltr" type="email" autoComplete="email" maxLength={254} hasError={invalid}
        aria-invalid={invalid} aria-describedby={invalid ? "checkout-email-error" : undefined}
        {...form.register("email", { setValueAs: (value: string | undefined) => value?.trim() || undefined })} />
    </CheckoutField>}
    {!customer?.marketingConsent && (customer?.email || email) && <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" className="size-4 accent-primary" {...form.register("marketingConsent")} />{t("offers")}
    </label>}
  </div>;
}
