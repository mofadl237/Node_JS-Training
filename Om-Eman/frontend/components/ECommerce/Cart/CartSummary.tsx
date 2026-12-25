"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { CountUp } from "@/components/Animation/CountUp";
import CartCheckoutLink from "@/components/ECommerce/Cart/CartCheckoutLink";
import { formatPriceAmount } from "@/lib/price";
import type { IStoreOnlineProductDiscount } from "@/interface/store";

interface IProps {
  subtotal: string;
  itemsCount: number;
  freeShippingThreshold: string | null;
  onlineProductDiscount: IStoreOnlineProductDiscount | null;
  showCheckout: boolean;
}

const toNum = (value: string | null | undefined): number => {
  const n = Number(value ?? "0");
  return Number.isFinite(n) ? n : 0;
};

const fmt = (value: number): string =>
  Math.abs(value % 1) < 0.0001 ? value.toFixed(0) : value.toFixed(2);

const CartSummary = ({
  subtotal,
  itemsCount,
  freeShippingThreshold,
  onlineProductDiscount,
  showCheckout,
}: IProps) => {
  const t = useTranslations("cart");
  const tCommon = useTranslations("common");
  const numericSubtotal = Number(subtotal);
  const decimals = Number.isInteger(numericSubtotal) ? 0 : 2;
  const currency = tCommon("currencyEgp");

  const threshold = toNum(freeShippingThreshold);
  const subtotalValue = toNum(subtotal);
  const freeShippingRemaining = threshold > 0 ? Math.max(0, threshold - subtotalValue) : 0;
  const freeShippingReached = threshold > 0 && subtotalValue >= threshold;

  const minOnline = toNum(onlineProductDiscount?.minOrderSubtotal ?? null);
  const discountValue = toNum(onlineProductDiscount?.discountValue ?? null);
  const onlineRemaining = minOnline > 0 ? Math.max(0, minOnline - subtotalValue) : 0;
  const onlineReached = minOnline > 0 && subtotalValue >= minOnline;
  const hasOnlineDiscount = Boolean(onlineProductDiscount && discountValue > 0);
  const isPercent = onlineProductDiscount?.discountType === "PERCENTAGE";
  const discountLabel = isPercent ? `${fmt(discountValue)}%` : `${fmt(discountValue)} ${currency}`;
  const estimatedSaving = isPercent ? (subtotalValue * discountValue) / 100 : discountValue;

  return (
    <section className="space-y-3 rounded-lg bg-paper p-4" aria-label={t("summary")}>
      <p className="text-sm text-ink-soft">{t("itemCount", { count: itemsCount })}</p>
      <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-3">
        <span className="text-ink">{t("subtotal")}</span>
        <CountUp
          value={numericSubtotal}
          decimals={decimals}
          suffix={` ${currency}`}
          className="font-semibold text-ink"
        />
      </div>

      {hasOnlineDiscount && onlineProductDiscount ? (
        <div className="rounded-md border border-primary/15 bg-primary/5 p-3 text-sm">
          {minOnline <= 0 || onlineReached ? (
            <p className="text-success">
              {t("onlineDiscountReady", {
                discount: discountLabel,
                saving: fmt(estimatedSaving),
                currency,
              })}
            </p>
          ) : (
            <p className="text-ink">
              {t("onlineDiscountRemaining", {
                amount: formatPriceAmount(String(onlineRemaining)),
                currency,
                discount: discountLabel,
                min: formatPriceAmount(String(minOnline)),
              })}
            </p>
          )}
        </div>
      ) : null}

      {threshold > 0 ? (
        <div className="rounded-md border border-ink/10 bg-surface-2 p-3 text-sm">
          {freeShippingReached ? (
            <p className="text-success">{t("freeShippingReached")}</p>
          ) : (
            <p className="text-ink">
              {t("freeShippingRemaining", {
                amount: formatPriceAmount(String(freeShippingRemaining)),
                currency,
                threshold: formatPriceAmount(freeShippingThreshold ?? "0"),
              })}
            </p>
          )}
        </div>
      ) : null}

      {showCheckout ? (
        <div className="border-t border-ink/10 pt-3">
          <CartCheckoutLink />
        </div>
      ) : null}
    </section>
  );
};

export default memo(CartSummary);
