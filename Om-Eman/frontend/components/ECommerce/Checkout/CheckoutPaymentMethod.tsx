"use client";

import { memo } from "react";
import { BadgePercent } from "lucide-react";
import { useTranslations } from "next-intl";
import CheckoutFocusSection from "@/components/ECommerce/Checkout/CheckoutFocusSection";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { resolveCheckoutFieldErrorKey } from "@/lib/checkoutFieldError";
import { cn } from "@/lib/utils";
import type { TCheckoutForm } from "@/validation/checkout";
import type { IOnlinePaymentOption } from "@/interface/onlinePayment";
import type { ICheckoutQuote } from "@/interface";
import OnlinePaymentChannelPicker from "./OnlinePaymentChannelPicker";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
  isDisabled: boolean;
  onlinePaymentOptions: IOnlinePaymentOption[];
  onlineMinimum: number;
  currentQuote: ICheckoutQuote | null;
  onlinePreviewQuote: ICheckoutQuote | null;
  isPreviewLoading: boolean;
}

type TIncentiveKind = "products" | "shipping" | "both";

function toNum(value: string | undefined): number {
  const n = Number(value ?? "0");
  return Number.isFinite(n) ? n : 0;
}

function formatEgp(value: number, currency: string): string {
  const fixed = Math.abs(value % 1) < 0.0001 ? value.toFixed(0) : value.toFixed(2);
  return fixed + " " + currency;
}

function resolveIncentiveKind(product: number, shipping: number): TIncentiveKind | null {
  if (product > 0 && shipping > 0) return "both";
  if (product > 0) return "products";
  if (shipping > 0) return "shipping";
  return null;
}

function incentiveLabel(t: ReturnType<typeof useTranslations>, kind: TIncentiveKind, amount: number, currency: string): string {
  const amountText = formatEgp(amount, currency);
  if (kind === "both") return t("checkout.onlineDiscountBoth", { amount: amountText });
  if (kind === "products") return t("checkout.onlineDiscountProducts", { amount: amountText });
  return t("checkout.onlineDiscountShipping", { amount: amountText });
}

function governorateReady(form: UseFormReturn<TCheckoutForm>): boolean {
  const values = form.getValues();
  return values.address.governorate.trim().length >= 2 && values.address.city.trim().length >= 2;
}

const CheckoutPaymentMethod = ({
  form,
  isDisabled,
  onlinePaymentOptions,
  onlineMinimum,
  currentQuote,
  onlinePreviewQuote,
  isPreviewLoading,
}: IProps) => {
  const t = useTranslations();
  const { register, formState } = form;
  const paymentField = register("paymentMethod");
  const paymentMethod = useWatch({ control: form.control, name: "paymentMethod" });
  const hasOnline = onlinePaymentOptions.length > 0;

  const preview = onlinePreviewQuote;
  const productDiscount = toNum(preview?.onlinePaymentProductDiscount);
  const shippingDiscount = toNum(preview?.onlinePaymentShippingDiscount);
  const totalDiscount = productDiscount + shippingDiscount;
  const kind = resolveIncentiveKind(productDiscount, shippingDiscount);
  const showLoading = hasOnline && !preview && isPreviewLoading && governorateReady(form);
  const codTotal = toNum(currentQuote?.grandTotal);
  const onlineTotal = toNum(onlinePreviewQuote?.grandTotal);
  const savingsVsCurrent = paymentMethod === "COD" && currentQuote && preview ? Math.max(0, codTotal - onlineTotal) : totalDiscount;
  const currency = t("common.currencyEgp");

  return (
    <CheckoutFocusSection id="checkout-payment">
      <fieldset
        className="space-y-3"
        aria-describedby={formState.errors.paymentMethod ? "checkout-payment-error" : undefined}
      >
        <legend className="font-display text-xl text-ink">{t("checkout.paymentMethodTitle")}</legend>
        {hasOnline && onlineMinimum > 0 ? (
          <p className="flex items-center gap-3 rounded-xl border border-accent/25 bg-accent/10 px-4 py-3 text-sm font-semibold leading-6 text-ink motion-safe:animate-page-in">
            <BadgePercent className="size-6 shrink-0 text-primary" aria-hidden />
            {t("checkout.onlineMinimumNote", { amount: onlineMinimum })}
          </p>
        ) : <p className="text-sm text-ink-soft">{t("checkout.paymentMethodHint")}</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={cn("flex items-start gap-2 rounded-xl border p-3 text-ink transition-colors", paymentMethod === "COD" ? "border-ink/20 bg-paper" : "border-ink/10 bg-paper/70")}>
            <input
              type="radio"
              value="COD"
              disabled={isDisabled}
              className="mt-0.5 size-4 accent-primary focus-visible:outline-2 focus-visible:outline-primary"
              {...paymentField}
            />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{t("checkout.paymentCod")}</span>
              <span className="mt-1 block text-xs text-ink-soft">{t("checkout.paymentCodHint")}</span>
            </span>
          </label>

          {hasOnline ? (
            <label className={cn("relative flex items-start gap-2 rounded-xl border p-3 text-ink transition-colors", paymentMethod === "ONLINE_TRANSFER" ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-primary/25 bg-paper")}>
              <input
                type="radio"
                value="ONLINE_TRANSFER"
                disabled={isDisabled}
                className="mt-0.5 size-4 accent-primary focus-visible:outline-2 focus-visible:outline-primary"
                {...paymentField}
              />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">{t("checkout.paymentOnline")}</span>
                  {kind && savingsVsCurrent > 0 ? (
                    <span className="inline-flex rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                      {t("checkout.onlineSaveBadge", { amount: formatEgp(savingsVsCurrent, currency) })}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-xs text-ink-soft">
                  {showLoading
                    ? t("checkout.onlineDiscountCalculating")
                    : kind && savingsVsCurrent > 0
                      ? incentiveLabel(t, kind, savingsVsCurrent, currency)
                      : t("checkout.paymentOnlineHint")}
                </span>
                {kind && savingsVsCurrent > 0 ? <span className="mt-1 block text-[11px] text-success">{t("checkout.onlineDiscountEncourage")}</span> : null}
              </span>
            </label>
          ) : null}
        </div>
      </fieldset>
      {paymentMethod === "ONLINE_TRANSFER" ? (
        <OnlinePaymentChannelPicker options={onlinePaymentOptions} form={form} isDisabled={isDisabled} />
      ) : null}
      {formState.errors.paymentMethod ? (
        <p id="checkout-payment-error" role="alert" className="mt-2 text-sm text-danger">
          {t(resolveCheckoutFieldErrorKey("paymentMethod"))}
        </p>
      ) : null}
    </CheckoutFocusSection>
  );
};

export default memo(CheckoutPaymentMethod);
