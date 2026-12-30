"use client";

import { memo, useEffect, useRef, useState } from "react";
import { feedback } from "@/lib/storeFeedback";
import { useTranslations } from "next-intl";
import { Shake } from "@/components/Animation/Shake";
import CheckoutField from "@/components/ECommerce/Checkout/CheckoutField";
import CheckoutFocusSection from "@/components/ECommerce/Checkout/CheckoutFocusSection";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ICheckoutQuote } from "@/interface";

interface IProps {
  couponCode?: string;
  quote: ICheckoutQuote | null;
  quoteErrorKey?: string;
  isQuoteLoading: boolean;
  onCouponChange: (couponCode?: string) => void;
}

const CheckoutCoupon = ({
  couponCode,
  quote,
  quoteErrorKey,
  isQuoteLoading,
  onCouponChange,
}: IProps) => {
  const t = useTranslations();
  const tCommon = useTranslations("common");
  const [code, setCode] = useState(couponCode ?? "");

  const normalizedCode = code.trim();
  const isDisabled = normalizedCode.length === 0;

  const handleApply = () => {
    if (!isDisabled) onCouponChange(normalizedCode);
  };

  const handleClear = () => {
    setCode("");
    onCouponChange(undefined);
  };

  const shippingApplied = Boolean(quote?.shippingCouponDiscount && quote.shippingCouponDiscount !== "0.0000");
  const hasAppliedCoupon =
    Boolean(couponCode) &&
    Boolean(quote) &&
    Boolean(quote && (shippingApplied || quote.couponDiscount !== "0.0000"));
  const appliedCouponCode = couponCode ?? "";
  const appliedCouponDiscount = (shippingApplied ? quote?.shippingCouponDiscount : quote?.couponDiscount) ?? "0.0000";
  const heard = useRef("");
  useEffect(() => {
    if (!couponCode) heard.current = "";
    if (!couponCode || !hasAppliedCoupon || isQuoteLoading || quoteErrorKey || heard.current === couponCode) return;
    if (!(Number(appliedCouponDiscount) > 0)) return;
    heard.current = couponCode;
    feedback("coupon");
  }, [couponCode, hasAppliedCoupon, isQuoteLoading, quoteErrorKey, appliedCouponDiscount]);

  return (
    <CheckoutFocusSection id="checkout-coupon" className="space-y-3">
      <h2 className="font-display text-xl text-ink">
        {t("checkout.couponTitle")}
      </h2>
      <Shake isShaking={Boolean(quoteErrorKey)}>
        <CheckoutField
          label={t("checkout.couponPlaceholder")}
          htmlFor="checkout-coupon-code"
        >
          <Input id="checkout-coupon-code" value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder={t("checkout.couponPlaceholder")}
            aria-describedby={quoteErrorKey ? "checkout-coupon-error" : hasAppliedCoupon ? "checkout-coupon-success" : undefined} />
        </CheckoutField>
      </Shake>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={handleApply}
          disabled={isDisabled}
          isLoading={isQuoteLoading}
        >
          {t("checkout.applyCoupon")}
        </Button>
        {couponCode ? (
          <Button variant="ghost" onClick={handleClear}>
            {t("checkout.clearCoupon")}
          </Button>
        ) : null}
      </div>
      <div aria-live="polite" className="space-y-1">
        {quoteErrorKey ? (
          <p id="checkout-coupon-error" role="alert" className="text-sm text-danger">
            {t(quoteErrorKey)}
          </p>
        ) : null}
        {couponCode && quote?.shippingCouponSkipped && <p className="text-sm text-ink-soft">{t("checkout.shippingCouponSkipped")}</p>}
        {hasAppliedCoupon ? (
          <p id="checkout-coupon-success" className="text-sm text-success">
            {t(shippingApplied ? "checkout.shippingCouponApplied" : "checkout.couponApplied", {
              code: appliedCouponCode,
              discount: appliedCouponDiscount,
              currency: tCommon("currencyEgp"),
            })}
          </p>
        ) : null}
      </div>
    </CheckoutFocusSection>
  );
};

export default memo(CheckoutCoupon);
