"use client";

import { useCallback, useRef, useState } from "react";
import type { BaseSyntheticEvent } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { ICheckoutQuote, ICheckoutResult } from "@/interface";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAuthLocale } from "@/hooks/useAuthLocale";
import { cartApi, type IStoreCart } from "@/store/cartApi";
import { isApiError } from "@/lib/apiError";
import { clearCartToken, readCartToken } from "@/lib/cartToken";
import { resolveCheckoutSubmitErrorKey } from "@/lib/checkoutError";
import { cartLinesToCheckoutItems, toCheckoutPayload } from "@/lib/checkoutForm";
import { usePlaceOrderMutation } from "@/store/checkoutApi";
import { feedback, primeSound } from "@/lib/storeFeedback";
import { uploadProofImage } from "@/lib/proofUpload";
import type { TCheckoutForm } from "@/validation/checkout";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
  cart: IStoreCart;
  couponCode?: string;
  quote: ICheckoutQuote | null;
  proofFile: File | null;
  transactionReference: string;
  quoteIsLoading: boolean;
  hasInvalidItems: boolean;
  onSuccess: (result: ICheckoutResult) => void;
}

export const useCheckoutSubmit = ({
  form,
  cart,
  couponCode,
  quote,
  proofFile,
  transactionReference,
  quoteIsLoading,
  hasInvalidItems,
  onSuccess,
}: IProps) => {
  const dispatch = useAppDispatch();
  const locale = useAuthLocale() ?? "ar";
  const [placeOrder, { isLoading }] = usePlaceOrderMutation();
  const inFlight = useRef(false);
  const [isPending, setIsPending] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [errorKey, setError] = useState<string | undefined>(undefined);

  const release = useCallback(() => {
    inFlight.current = false;
    setIsLocked(false);
    setIsPending(false);
  }, []);

  const submit = useCallback(
    (event?: BaseSyntheticEvent) => {
      event?.preventDefault();
      if (inFlight.current) return;
      primeSound();
      const setErrorKey = (key: string | undefined) => {
        if (key) feedback("error");
        setError(key);
      };

      inFlight.current = true;
      setIsLocked(true);
      setIsPending(true);
      setErrorKey(undefined);

      void form.handleSubmit(
        async (values) => {
          if (hasInvalidItems || cart.lines.length === 0) {
            setErrorKey("checkout.errors.invalidQuantity");
            release();
            return;
          }
          if (quoteIsLoading) {
            setErrorKey("checkout.errors.quotePending");
            release();
            return;
          }
          if (!quote || quote.paymentMethod !== values.paymentMethod) {
            setErrorKey("checkout.errors.quoteMissing");
            release();
            return;
          }
          if (Date.parse(quote.quoteExpiresAt) <= Date.now()) {
            setErrorKey("checkout.errors.quoteExpired");
            release();
            return;
          }

          try {
            const items = cartLinesToCheckoutItems(cart.lines);
            const payload = toCheckoutPayload(
              { ...values, couponCode, items },
              readCartToken(),
              quote.quoteId,
            );
            if (values.paymentMethod === "ONLINE_TRANSFER") {
              if (!proofFile || !values.onlinePaymentMethodId || quote.paymentInstructions?.id !== values.onlinePaymentMethodId || !quote.proofUploadSignature) {
                setErrorKey(!proofFile ? "payment.errors.fileRequired" : "checkout.errors.quoteMissing");
                release();
                return;
              }
              const upload = await uploadProofImage({ file: proofFile, signature: quote.proofUploadSignature });
              if (!upload.ok) {
                setErrorKey(upload.errorKey);
                release();
                return;
              }
              payload.proofImageUrl = upload.secureUrl;
              feedback("upload");
              payload.transactionReference = transactionReference.trim() || undefined;
            }
            const checkoutResult = await placeOrder({ ...payload, locale }).unwrap();
            feedback("success");
            onSuccess(checkoutResult);
            clearCartToken();
            dispatch(cartApi.util.resetApiState());
          } catch (error) {
            setErrorKey(resolveCheckoutSubmitErrorKey(error));
            if (isApiError(error) && error.status === 0) {
              setIsPending(false);
              return;
            }
            release();
          }
        },
        () => {
          setErrorKey("checkout.errors.validation");
          release();
        },
      )(event);
    },
    [
      cart,
      couponCode,
      dispatch,
      form,
      hasInvalidItems,
      locale,
      onSuccess,
      placeOrder,
      proofFile,
      quote,
      quoteIsLoading,
      release,
      transactionReference,
    ],
  );

  return {
    submit,
    isSubmitting: isPending || isLoading,
    isLocked,
    errorKey,
  };
};
