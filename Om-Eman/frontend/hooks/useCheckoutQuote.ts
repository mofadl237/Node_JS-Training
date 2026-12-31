"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ICheckoutQuote, ICheckoutItem, TCheckoutPaymentMethod } from "@/interface";
import { isApiError } from "@/lib/apiError";
import { resolveCheckoutErrorKey } from "@/lib/checkoutError";
import { useGetCheckoutQuoteMutation } from "@/store/checkoutApi";

interface IProps {
  enabled?: boolean;
  governorate: string;
  city: string;
  district?: string;
  centerId?: string;
  villageId?: string;
  items: ICheckoutItem[];
  couponCode?: string;
  paymentMethod: TCheckoutPaymentMethod;
  onlinePaymentMethodId?: string;
}

export const useCheckoutQuote = ({
  enabled = true,
  governorate,
  city,
  district,
  centerId, villageId,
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
  const area = JSON.stringify([governorate, city, district, centerId, villageId, couponCode, paymentMethod, onlinePaymentMethodId, items]);
  const [resolvedArea, setResolvedArea] = useState("");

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

    const request = getQuote({
      address: { governorate: governorate.trim(), city: city.trim(), ...(district?.trim() ? { district: district.trim() } : {}),
        ...(centerId ? { centerId } : {}), ...(villageId ? { villageId } : {}) },
      items,
      ...(couponCode ? { couponCode } : {}),
      paymentMethod,
      ...(paymentMethod === "ONLINE_TRANSFER" && onlinePaymentMethodId ? { onlinePaymentMethodId } : {}),
    });
    void request.unwrap()
      .then((result) => {
        if (sequence.current !== current) return;
        setResolvedArea(area);
        setQuote(result);
      })
      .catch((error) => {
        if (sequence.current !== current) return;
        setQuote(null);
        setResolvedArea(area);
        setErrorKey(
          isApiError(error)
            ? resolveCheckoutErrorKey(error, "checkout.loadFailed")
            : "checkout.errors.networkUnclear",
        );
      });
    return request.abort;
  }, [area, centerId, villageId, city, district, couponCode, getQuote, governorate, items, onlinePaymentMethodId, paymentMethod]);

  useEffect(() => {
    sequence.current += 1;
    if (!enabled) return;
    let abort: (() => void) | undefined;
    const timer = window.setTimeout(() => { abort = refresh(); }, centerId || villageId ? 60 : 250);
    return () => { sequence.current += 1; window.clearTimeout(timer); abort?.(); };
  }, [refresh, centerId, villageId, enabled]);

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

  const pendingArea = !enabled || area !== resolvedArea;
  return {
    quote: pendingArea ? null : quote,
    isLoading: enabled && (mutation.isLoading || (pendingArea && city.trim().length >= 2 && governorate.trim().length >= 2 && items.length > 0)),
    errorKey: pendingArea ? undefined : errorKey,
    isExpired: !pendingArea && isExpired,
    refresh,
  };
};
