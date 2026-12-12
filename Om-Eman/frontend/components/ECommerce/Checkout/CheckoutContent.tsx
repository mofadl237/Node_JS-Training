"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import CheckoutAddressForm from "@/components/ECommerce/Checkout/CheckoutAddressForm";
import CheckoutCoupon from "@/components/ECommerce/Checkout/CheckoutCoupon";
import CheckoutItems from "@/components/ECommerce/Checkout/CheckoutItems";
import CheckoutPaymentMethod from "@/components/ECommerce/Checkout/CheckoutPaymentMethod";
import CheckoutShipping from "@/components/ECommerce/Checkout/CheckoutShipping";
import CheckoutStepper from "@/components/ECommerce/Checkout/CheckoutStepper";
import CheckoutSubmit from "@/components/ECommerce/Checkout/CheckoutSubmit";
import CheckoutSummary from "@/components/ECommerce/Checkout/CheckoutSummary";
import { useCheckoutForm } from "@/hooks/useCheckoutForm";
import { useCheckoutSubmit } from "@/hooks/useCheckoutSubmit";
import { useCheckoutQuote } from "@/hooks/useCheckoutQuote";
import { resolveCheckoutErrorKey } from "@/lib/checkoutError";
import { CHECKOUT_SUCCESS_HREF } from "@/lib/routes";
import { useGetShippingAreasQuery } from "@/store/shippingApi";
import type { IStoreCart } from "@/store/cartApi";
import type { IOnlinePaymentOption } from "@/interface/onlinePayment";

interface IProps {
  cart: IStoreCart;
  onlinePaymentOptions: IOnlinePaymentOption[];
}

const CheckoutContent = ({ cart, onlinePaymentOptions }: IProps) => {
  const t = useTranslations();
  const router = useRouter();
  const [couponCode, setCouponCode] = useState<string | undefined>(undefined);
  const [isSubmitSucceeded, setIsSubmitSucceeded] = useState(false);
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { form, items, hasInvalidItems, governorate, city, paymentMethod } = useCheckoutForm({
    lines: cart.lines,
  });
  const handleCouponChange = useCallback((nextCouponCode?: string) => {
    setCouponCode(nextCouponCode);
  }, []);
  const goToReceipt = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(CHECKOUT_SUCCESS_HREF);
      return;
    }
    setIsSubmitSucceeded(true);
    navigationTimer.current = setTimeout(() => {
      router.push(CHECKOUT_SUCCESS_HREF);
    }, 520);
  }, [router]);
  useEffect(() => {
    return () => {
      if (navigationTimer.current !== null) clearTimeout(navigationTimer.current);
    };
  }, []);
  const {
    data: areas = [],
    error: areasError,
    isLoading: areAreasLoading,
  } = useGetShippingAreasQuery();
  const {
    quote,
    isLoading: isQuoteLoading,
    errorKey: quoteErrorKey,
    isExpired,
    refresh: refreshQuote,
  } = useCheckoutQuote({
    governorate,
    city,
    items,
    couponCode,
    paymentMethod,
  });
  const activeStep = !governorate || !city ? 0 : quote ? 2 : 1;
  const areasErrorKey = areasError
    ? resolveCheckoutErrorKey(areasError, "checkout.loadFailed")
    : undefined;
  const displayedQuoteErrorKey = isExpired
    ? "checkout.errors.quoteExpired"
    : quoteErrorKey;
  const { submit, isSubmitting, isLocked, errorKey, receiptErrorKey } =
    useCheckoutSubmit({
      form,
      cart,
      couponCode,
      quoteId: quote?.quoteId,
      quoteExpiresAt: quote?.quoteExpiresAt,
      quoteIsLoading: isQuoteLoading,
      hasInvalidItems,
      onSuccess: goToReceipt,
    });

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {hasInvalidItems || form.formState.errors.items ? <p role="alert" className="text-sm text-danger">{t("checkout.errors.invalidQuantity")}</p> : null}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <CheckoutStepper activeStep={activeStep} />
          <CheckoutItems lines={cart.lines} />
          <CheckoutAddressForm
            form={form}
            areas={areas}
            isAreasLoading={areAreasLoading}
            areasErrorKey={areasErrorKey}
          />
          <CheckoutPaymentMethod form={form} isDisabled={isSubmitting} onlinePaymentOptions={onlinePaymentOptions} />
        </div>
        <div className="space-y-6">
          <CheckoutShipping
            governorate={governorate}
            city={city}
            isLoading={isQuoteLoading}
            quote={quote}
            errorKey={displayedQuoteErrorKey}
          />
          <CheckoutCoupon
            couponCode={couponCode}
            quote={quote}
            quoteErrorKey={displayedQuoteErrorKey}
            isQuoteLoading={isQuoteLoading}
            onCouponChange={handleCouponChange}
          />
          <CheckoutSummary
            itemsCount={cart.itemsCount}
            quote={quote}
            isQuoteLoading={isQuoteLoading}
            quoteErrorKey={displayedQuoteErrorKey}
            onRetry={refreshQuote}
          />
          <CheckoutSubmit
            disabled={
              hasInvalidItems ||
              isLocked ||
              isQuoteLoading ||
              !quote ||
              isExpired
            }
            isSubmitting={isSubmitting}
            isSuccess={isSubmitSucceeded}
            errorKey={errorKey}
            receiptErrorKey={receiptErrorKey}
          />
        </div>
      </div>
    </form>
  );
};

export default CheckoutContent;
