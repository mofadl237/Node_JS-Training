"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";

interface IProps {
  disabled: boolean;
  isSubmitting: boolean;
  isOnline: boolean;
  errorKey?: string;
}

const CheckoutSubmit = ({
  disabled,
  isSubmitting,
  isOnline,
  errorKey,
}: IProps) => {
  const t = useTranslations();

  return (
    <div className="space-y-2">
      {errorKey ? (
        <p id="checkout-submit-error" role="alert" className="text-sm text-danger">
          {t(errorKey)}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={disabled}
        isLoading={isSubmitting}
        aria-describedby={errorKey ? "checkout-submit-error" : undefined}
      >
        {t(isOnline ? "onlinePayment.submitOrderWithProof" : "checkout.submit")}
      </Button>
      <p className="text-center text-xs text-ink-soft">{t("checkout.submitNotice")}</p>
    </div>
  );
};

export default memo(CheckoutSubmit);
