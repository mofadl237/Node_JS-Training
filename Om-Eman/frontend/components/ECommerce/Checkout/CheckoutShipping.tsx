"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import CheckoutFocusSection from "@/components/ECommerce/Checkout/CheckoutFocusSection";
import { formatPriceAmount } from "@/lib/price";
import { Skeleton } from "@/components/ui/Skeleton";
import type { ICheckoutQuote } from "@/interface";

interface IProps {
  governorate: string;
  city: string;
  isLoading: boolean;
  quote: ICheckoutQuote | null;
  errorKey?: string;
}

const CheckoutShipping = ({
  governorate,
  city,
  isLoading,
  quote,
  errorKey,
}: IProps) => {
  const t = useTranslations();
  const hasSelectedArea = governorate.length > 0 && city.length > 0;

  let content;
  if (!hasSelectedArea) {
    content = <p className="text-sm text-ink-soft">{t("checkout.selectAreaFirst")}</p>;
  } else if (isLoading) {
    content = (
      <div className="space-y-2" aria-hidden="true">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  } else if (errorKey) {
    content = (
      <p role="alert" className="text-sm text-danger">
        {t(errorKey)}
      </p>
    );
  } else if (quote) {
    content = (
      <div className="space-y-2">
        <p key={quote.effectiveShipping} className="rounded-xl bg-primary/10 p-3 text-xl font-bold tabular-nums text-primary motion-safe:animate-page-in">
          <bdi>{formatPriceAmount(quote.effectiveShipping)}</bdi> {t("common.currencyEgp")}
        </p>
        {quote.freeShippingApplied ? (
          <p className="text-sm text-success">
            {t("checkout.freeShippingApplied")}
          </p>
        ) : null}
      </div>
    );
  } else {
    content = (
      <p className="text-sm text-ink-soft">{t("checkout.shippingUnavailable")}</p>
    );
  }

  return (
    <CheckoutFocusSection id="checkout-shipping" className="space-y-3">
      <h2 className="font-display text-xl text-ink">
        {t("checkout.shippingTitle")}
      </h2>
      <div aria-live="polite">{content}</div>
    </CheckoutFocusSection>
  );
};

export default memo(CheckoutShipping);
