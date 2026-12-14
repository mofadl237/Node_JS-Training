"use client";

import { memo, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { Link } from "@/i18n/navigation";
import CheckoutFocusSection from "@/components/ECommerce/Checkout/CheckoutFocusSection";
import PaymentProofForm from "@/components/ECommerce/Checkout/PaymentProofForm";
import OnlinePaymentInstructions from "./OnlinePaymentInstructions";
import CheckoutSuccessSkeleton from "@/components/Skelton/CheckoutSuccessSkeleton";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { useOrderReceipt } from "@/hooks/useOrderReceipt";
import { CART_HREF, TRACK_HREF } from "@/lib/routes";
import type { ICheckoutResult } from "@/interface";

interface IProps {
  placedOrder?: ICheckoutResult;
  savedInSession?: boolean;
}

const OrderSuccess = ({ placedOrder, savedInSession = true }: IProps) => {
  const t = useTranslations("orderSuccess");
  const stored = useOrderReceipt();
  const receipt = placedOrder ?? stored.receipt;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (placedOrder && !savedInSession) headingRef.current?.focus();
  }, [placedOrder, savedInSession]);

  if (!placedOrder && stored.status === "loading") return <CheckoutSuccessSkeleton />;

  if (!receipt) {
    return (
      <ErrorState
        title={t("missingTitle")}
        body={t("missingBody")}
        action={
          <Link href={CART_HREF} className={buttonVariants({ variant: "soft" })}>
            {t("backToCart")}
          </Link>
        }
      />
    );
  }

  const totals = receipt.totals;
  const paymentLabel =
    receipt.paymentMethod === "COD" ? t("paymentCod") : t("paymentOnline");

  return (
    <CheckoutFocusSection id="order-success" className="space-y-5">
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-success" role="status">
          <Check
            aria-hidden="true"
            className="size-5 checkout-check-draw"
            strokeWidth={2.5}
          />
          {t("confirmed")}
        </p>
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl text-ink">{t("title")}</h2>
        <p className="text-ink-soft">
          {receipt.paymentMethod === "COD" ? t("codMessage") : receipt.paymentStatus === "PROOF_UPLOADED" ? t("proofReceived") : t("onlineMessage")}
        </p>
      </div>
      {receipt.paymentMethod === "ONLINE_TRANSFER" && receipt.paymentStatus !== "PROOF_UPLOADED" ? (
        <>
          {receipt.paymentInstructions ? <OnlinePaymentInstructions instructions={receipt.paymentInstructions}
            amount={totals.grandTotal} currency={totals.currency} /> : (
            <p role="alert" className="rounded-md bg-surface-2 p-3 text-sm text-ink">{t("paymentDetailsMissing")}</p>
          )}
          <PaymentProofForm key={receipt.orderId} order={receipt} />
        </>
      ) : null}
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-md bg-paper p-3">
          <dt className="text-ink-soft">{t("orderNumber")}</dt>
          <dd className="font-semibold text-ink">{receipt.orderNumber}</dd>
        </div>
        <div className="rounded-md bg-paper p-3">
          <dt className="text-ink-soft">{t("paymentMethod")}</dt>
          <dd className="font-semibold text-ink">{paymentLabel}</dd>
        </div>
        <div className="rounded-md bg-paper p-3">
          <dt className="text-ink-soft">{t("subtotal")}</dt>
          <dd className="font-semibold text-ink">
            {totals.subtotal} {totals.currency}
          </dd>
        </div>
        <div className="rounded-md bg-paper p-3">
          <dt className="text-ink-soft">{t("discount")}</dt>
          <dd className="font-semibold text-ink">
            {totals.discountTotal} {totals.currency}
          </dd>
        </div>
        <div className="rounded-md bg-paper p-3">
          <dt className="text-ink-soft">{t("shipping")}</dt>
          <dd className="font-semibold text-ink">
            {totals.shippingTotal} {totals.currency}
          </dd>
        </div>
        <div className="rounded-md bg-paper p-3">
          <dt className="text-ink-soft">{t("tax")}</dt>
          <dd className="font-semibold text-ink">
            {totals.taxTotal} {totals.currency}
          </dd>
        </div>
        <div className="rounded-md bg-primary/10 p-3 sm:col-span-2">
          <dt className="text-ink-soft">{t("grandTotal")}</dt>
          <dd className="font-display text-xl text-ink">
            {totals.grandTotal} {totals.currency}
          </dd>
        </div>
      </dl>
      <div className="rounded-md bg-surface-2 p-3 text-sm text-ink-soft">
        {t(savedInSession ? "sessionNotice" : "receiptInMemory")}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href={TRACK_HREF} className={buttonVariants()}>
          {t("trackOrder")}
        </Link>
        <Link href={CART_HREF} className={buttonVariants({ variant: "soft" })}>
          {t("continueShopping")}
        </Link>
      </div>
    </CheckoutFocusSection>
  );
};

export default memo(OrderSuccess);
