"use client";
import { feedback, primeSound } from "@/lib/storeFeedback";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import CheckoutAddressForm from "@/components/ECommerce/Checkout/CheckoutAddressForm";
import CheckoutCoupon from "@/components/ECommerce/Checkout/CheckoutCoupon";
import CheckoutItems from "@/components/ECommerce/Checkout/CheckoutItems";
import CheckoutOnlineProofFields from "./CheckoutOnlineProofFields";
import CheckoutPaymentMethod from "@/components/ECommerce/Checkout/CheckoutPaymentMethod";
import CheckoutShipping from "@/components/ECommerce/Checkout/CheckoutShipping";
import CheckoutStepper from "@/components/ECommerce/Checkout/CheckoutStepper";
import CheckoutSubmit from "@/components/ECommerce/Checkout/CheckoutSubmit";
import CheckoutSummary from "@/components/ECommerce/Checkout/CheckoutSummary";
import { useCheckoutForm } from "@/hooks/useCheckoutForm";
import { useCheckoutSubmit } from "@/hooks/useCheckoutSubmit";
import { useCheckoutQuote } from "@/hooks/useCheckoutQuote";
import type { IStoreCart } from "@/store/cartApi";
import type { IOnlinePaymentOption } from "@/interface/onlinePayment";
import type { ICheckoutResult } from "@/interface";

interface IProps {
  cart: IStoreCart;
  onlinePaymentOptions: IOnlinePaymentOption[];
  onlineMinimum: number;
  onOrderPlaced: (result: ICheckoutResult) => void;
}

interface IProofSelection {
  quoteId: string;
  file: File;
}

const CheckoutContent = ({ cart, onlinePaymentOptions, onlineMinimum, onOrderPlaced }: IProps) => {
  const t = useTranslations();
  const [couponCode, setCouponCode] = useState<string | undefined>(undefined);
  const [proofSelection, setProofSelection] = useState<IProofSelection | null>(null);
  const [transactionReference, setTransactionReference] = useState("");
  const { form, items, hasInvalidItems, governorate, city, district, centerId, villageId, paymentMethod, onlinePaymentMethodId } = useCheckoutForm({
    lines: cart.lines,
  });
  const handleCouponChange = useCallback((nextCouponCode?: string) => {
    setCouponCode(nextCouponCode);
  }, []);
  const {
    quote,
    isLoading: isQuoteLoading,
    errorKey: quoteErrorKey,
    isExpired,
    refresh: refreshQuote,
  } = useCheckoutQuote({
    centerId, villageId,
    governorate,
    city,
    district,
    items,
    couponCode,
    paymentMethod,
    onlinePaymentMethodId: paymentMethod === "ONLINE_TRANSFER" ? onlinePaymentMethodId : undefined,
  });
  const onlinePreview = useCheckoutQuote({
    enabled: paymentMethod === "COD" && onlinePaymentOptions.length > 0,
    centerId, villageId,
    governorate,
    city,
    district,
    items,
    couponCode,
    paymentMethod: "ONLINE_TRANSFER",
    onlinePaymentMethodId: onlinePaymentMethodId ?? onlinePaymentOptions[0]?.id,
  });
  const activeStep = !governorate || !city ? 0 : quote ? 2 : 1;
  const proofFile = proofSelection && proofSelection.quoteId === quote?.quoteId ? proofSelection.file : null;
  const displayedQuoteErrorKey = isExpired
    ? "checkout.errors.quoteExpired"
    : quoteErrorKey;
  const { submit, isSubmitting, isLocked, errorKey } =
    useCheckoutSubmit({
      form,
      cart,
      couponCode,
      quote, proofFile, transactionReference,
      quoteIsLoading: isQuoteLoading,
      hasInvalidItems,
      onSuccess: onOrderPlaced,
    });

  return (
    <form onSubmit={submit} noValidate className="space-y-6" onChange={event => {
      const field = event.target;
      if (field instanceof HTMLInputElement && field.type === "radio" && field.checked &&
        (field.name === "paymentMethod" || field.name === "onlinePaymentMethodId")) {
        primeSound();
        feedback("payment");
      }
    }}>
      {hasInvalidItems || form.formState.errors.items ? <p role="alert" className="text-sm text-danger">{t("checkout.errors.invalidQuantity")}</p> : null}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <CheckoutStepper activeStep={activeStep} />
          <CheckoutItems lines={cart.lines} />
          <CheckoutAddressForm form={form} />
          <CheckoutShipping
            governorate={governorate}
            city={city}
            isLoading={isQuoteLoading}
            quote={quote}
            errorKey={displayedQuoteErrorKey}
          />
          <CheckoutPaymentMethod
            onlineMinimum={onlineMinimum}
            form={form}
            isDisabled={isSubmitting}
            onlinePaymentOptions={onlinePaymentOptions}
            currentQuote={quote}
            onlinePreviewQuote={paymentMethod === "ONLINE_TRANSFER" ? quote : onlinePreview.quote}
            isPreviewLoading={paymentMethod === "ONLINE_TRANSFER" ? isQuoteLoading : onlinePreview.isLoading}
          />
          {paymentMethod === "ONLINE_TRANSFER" ? <CheckoutOnlineProofFields key={quote?.quoteId} quote={quote}
            methodId={onlinePaymentMethodId} disabled={isSubmitting} onFileChange={(file) => setProofSelection(file && quote ? { file, quoteId: quote.quoteId } : null)} onReferenceChange={setTransactionReference} /> : null}
        </div>
        <div className="space-y-6">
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
              (paymentMethod === "ONLINE_TRANSFER" && (!proofFile || !onlinePaymentMethodId || quote.paymentInstructions?.id !== onlinePaymentMethodId || !quote.proofUploadSignature)) ||
              isExpired
            }
            isSubmitting={isSubmitting}
            isOnline={paymentMethod === "ONLINE_TRANSFER"}
            errorKey={errorKey}
          />
        </div>
      </div>
    </form>
  );
};

export default CheckoutContent;
