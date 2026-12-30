"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ICheckoutQuote, ICheckoutItem, TCheckoutPaymentMethod } from "@/interface";
import { isApiError } from "@/lib/apiError";
import { resolveCheckoutErrorKey } from "@/lib/checkoutError";
import { useGetCheckoutQuoteMutation } from "@/store/checkoutApi";

interface IProps {
  governorate: string;
  city: string;
  district?: string;
  items: ICheckoutItem[];
  couponCode?: string;
  paymentMethod: TCheckoutPaymentMethod;
  onlinePaymentMethodId?: string;
}

export const useCheckoutQuote = ({
  governorate,
  city,
  district,
  items,
  couponCode,
  paymentMethod,
  onlinePaymentMethodId,
}: IProps) => {
  const [getQuote, mutation] = useGetCheckoutQuoteMutation();
  const sequence = useRef(0);
  const [quote, setQuote] = useState<ICheckoutQuote | null>(null);
  const [errorKey, setErrorKey] = useState<string | undefined>(undefined);
  const [isExpired, setIsExpired] = useState(false);

  const refresh = useCallback(() => {
    if (
      governorate.trim().length < 2 ||
      city.trim().length < 2 ||
      items.length === 0
    ) {
      setQuote(null);
      setErrorKey(undefined);
      setIsExpired(false);
      return;
    }

    const current = ++sequence.current;
    setQuote(null);
    setErrorKey(undefined);
    setIsExpired(false);

    void getQuote({
      address: { governorate: governorate.trim(), city: city.trim(), ...(district?.trim() ? { district: district.trim() } : {}) },
      items,
      ...(couponCode ? { couponCode } : {}),
      paymentMethod,
      ...(paymentMethod === "ONLINE_TRANSFER" && onlinePaymentMethodId ? { onlinePaymentMethodId } : {}),
    }).unwrap()
      .then((result) => {
        if (sequence.current !== current) return;
        setQuote(result);
      })
      .catch((error) => {
        if (sequence.current !== current) return;
        setQuote(null);
        setErrorKey(
          isApiError(error)
            ? resolveCheckoutErrorKey(error, "checkout.loadFailed")
            : "checkout.errors.networkUnclear",
        );
      });
  }, [city, district, couponCode, getQuote, governorate, items, onlinePaymentMethodId, paymentMethod]);

  useEffect(() => {
    sequence.current += 1;
    const timer = window.setTimeout(refresh, 250);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  useEffect(() => {
    if (!quote) return;
    const update = () => {
      const expired = Date.parse(quote.quoteExpiresAt) <= Date.now();
      setIsExpired(expired);
      if (expired) setQuote(null);
    };
    update();
    const remaining = Math.max(0, Date.parse(quote.quoteExpiresAt) - Date.now());
    const timer = window.setTimeout(update, remaining + 50);
    return () => window.clearTimeout(timer);
  }, [quote]);

  return {
    quote,
    isLoading: mutation.isLoading,
    errorKey,
    isExpired,
    refresh,
  };
};
