"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { BorderBeam } from "@/components/Animation/BorderBeam";
import { Spotlight } from "@/components/Animation/Spotlight";
import CheckoutFocusSection from "@/components/ECommerce/Checkout/CheckoutFocusSection";
import { PriceTag } from "@/components/shared/PriceTag";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import type { ICheckoutQuote } from "@/interface";

interface IProps {
  itemsCount: number;
  quote: ICheckoutQuote | null;
  isQuoteLoading: boolean;
  quoteErrorKey?: string;
  onRetry: () => void;
}

const CheckoutSummary = ({
  itemsCount,
  quote,
  isQuoteLoading,
  quoteErrorKey,
  onRetry,
}: IProps) => {
  const t = useTranslations();
  const hasResponse = Boolean(quote);

  return (
    <CheckoutFocusSection
      id="checkout-summary"
      className="space-y-0 bg-transparent p-0 shadow-none"
    >
      <Spotlight className="rounded-lg">
        <div className="relative space-y-4 rounded-lg bg-surface p-4 shadow-rest">
          <BorderBeam isActive={hasResponse} />
          <h2 className="font-display text-xl text-ink">
            {t("checkout.summaryTitle")}
          </h2>
          <dl className="divide-y divide-ink/10 text-sm">
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-ink-soft">{t("checkout.itemsCount")}</dt>
              <dd className="font-semibold text-ink">{itemsCount}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-ink-soft">{t("checkout.subtotal")}</dt>
              <dd>
                {quote ? (
                  <PriceTag price={quote.subtotal} />
                ) : isQuoteLoading ? (
                  <Skeleton className="h-5 w-20" aria-hidden="true" />
                ) : (
                  <span>-</span>
                )}
              </dd>
            </div>
            {quote && quote.onlinePaymentProductDiscount !== "0.0000" ? (
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-ink-soft">{t("checkout.onlineProductDiscount")}</dt>
                <dd><PriceTag price={`-${quote.onlinePaymentProductDiscount}`} /></dd>
              </div>
            ) : null}
            {quote && quote.couponDiscount !== "0.0000" ? (
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-ink-soft">{t("checkout.couponDiscount")}</dt>
                <dd><PriceTag price={`-${quote.couponDiscount}`} /></dd>
              </div>
            ) : null}
            {quote ? (
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-ink-soft">{t("checkout.originalShipping")}</dt>
                <dd><PriceTag price={quote.originalShipping} /></dd>
              </div>
            ) : null}
            {quote?.shippingCouponDiscount && quote.shippingCouponDiscount !== "0.0000" && (
              <div className="flex items-center justify-between gap-3 rounded-sm bg-success/10 px-2 py-2 text-success">
                <dt>{t("checkout.shippingCouponDiscount")}</dt>
                <dd><PriceTag price={`-${quote.shippingCouponDiscount}`} /></dd>
              </div>
            )}
            {quote && quote.onlinePaymentShippingDiscount !== "0.0000" ? (
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-ink-soft">{t("checkout.onlineShippingDiscount")}</dt>
                <dd><PriceTag price={`-${quote.onlinePaymentShippingDiscount}`} /></dd>
              </div>
            ) : null}
            {quote && quote.freeShippingDiscount !== "0.0000" ? (
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-ink-soft">{t("checkout.freeShippingDiscount")}</dt>
                <dd><PriceTag price={`-${quote.freeShippingDiscount}`} /></dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-ink-soft">{t("checkout.shipping")}</dt>
              <dd>
                {quote ? (
                  <PriceTag price={quote.effectiveShipping} />
                ) : isQuoteLoading ? (
                  <Skeleton className="h-5 w-20" aria-hidden="true" />
                ) : (
                  <span className="text-ink-soft">
                    {quoteErrorKey ? t(quoteErrorKey) : t("checkout.shippingPending")}
                  </span>
                )}
              </dd>
            </div>
            {quote ? (
              <>
                <div className="flex items-center justify-between gap-3 py-2">
                  <dt className="text-ink-soft">{t("checkout.totalSavings")}</dt>
                  <dd><PriceTag price={quote.totalSavings} /></dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2">
                  <dt className="font-semibold text-ink">{t("checkout.grandTotal")}</dt>
                  <dd><PriceTag price={quote.grandTotal} /></dd>
                </div>
              </>
            ) : null}
          </dl>
          {quote ? (
            <>
              {quote.paymentMethod === "ONLINE_TRANSFER" &&
              (quote.onlinePaymentProductDiscount !== "0.0000" ||
                quote.onlinePaymentShippingDiscount !== "0.0000") ? (
                <p className="text-xs text-success">
                  {t("checkout.onlineSavingsExplanation")}
                </p>
              ) : null}
              {quote.freeShippingApplied ? (
                <p className="text-xs text-success">
                  {quote.freeShippingReason === "THRESHOLD"
                    ? t("checkout.freeShippingThresholdReason")
                    : t("checkout.freeShippingProductReason")}
                </p>
              ) : null}
              <p className="text-xs text-ink-soft">{t("checkout.finalTotalNote")}</p>
            </>
          ) : !isQuoteLoading && quoteErrorKey ? (
            <Button size="sm" variant="soft" onClick={onRetry} type="button">
              {t("checkout.retryQuote")}
            </Button>
          ) : null}
        </div>
      </Spotlight>
    </CheckoutFocusSection>
  );
};

export default memo(CheckoutSummary);
