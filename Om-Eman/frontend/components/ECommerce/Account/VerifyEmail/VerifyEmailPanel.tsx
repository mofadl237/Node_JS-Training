"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import AccountFormCard from "@/components/ECommerce/Account/AccountFormCard";
import VerifyEmailResult, {
  type TVerifyEmailVariant,
} from "@/components/ECommerce/Account/VerifyEmail/VerifyEmailResult";
import { BrandLoader } from "@/components/shared/BrandLoader";
import { useVerifyEmailToken } from "@/hooks/useVerifyEmailToken";

const toErrorVariant = (errorKey: string | null): TVerifyEmailVariant => {
  switch (errorKey) {
    case "account.errors.tokenExpired":
      return "expired";
    case "account.errors.tokenAlreadyUsed":
      return "used";
    case "account.errors.tokenInvalid":
      return "invalid";
    default:
      return "failed";
  }
};

const VerifyEmailPanel = () => {
  // 1- state
  const t = useTranslations("account.verifyEmail");
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const { status, errorKey, retry } = useVerifyEmailToken(token);

  // 3- render
  if (status === "verifying") {
    return (
      <AccountFormCard title={t("verifying.title")} subtitle={t("verifying.body")}>
        <BrandLoader compact label={t("verifying.loader")} />
      </AccountFormCard>
    );
  }

  const variant: TVerifyEmailVariant =
    status === "success"
      ? "success"
      : status === "missing"
        ? "missing"
        : toErrorVariant(errorKey);

  return <VerifyEmailResult variant={variant} onRetry={retry} />;
};

export default memo(VerifyEmailPanel);
