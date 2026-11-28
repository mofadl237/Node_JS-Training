"use client";

import { memo } from "react";
import { Check, MailWarning } from "lucide-react";
import { useTranslations } from "next-intl";
import AccountFormCard from "@/components/ECommerce/Account/AccountFormCard";
import ResendVerificationForm from "@/components/ECommerce/Account/VerifyEmail/ResendVerificationForm";
import { Link } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/components/ui/Button";
import { ACCOUNT_LOGIN_HREF } from "@/lib/routes";
import { cn } from "@/lib/utils";

export type TVerifyEmailVariant =
  | "success"
  | "missing"
  | "invalid"
  | "expired"
  | "used"
  | "failed";

interface IProps {
  variant: TVerifyEmailVariant;
  onRetry: () => void;
}

const SHOWS_RESEND: readonly TVerifyEmailVariant[] = ["missing", "invalid", "expired", "used"];
const SHOWS_LOGIN: readonly TVerifyEmailVariant[] = ["success", "used", "failed"];

const VerifyEmailResult = ({ variant, onRetry }: IProps) => {
  // 1- state
  const t = useTranslations("account");
  const isSuccess = variant === "success";
  const Icon = isSuccess ? Check : MailWarning;

  // 3- render
  return (
    <AccountFormCard
      title={t(`verifyEmail.${variant}.title`)}
      subtitle={t(`verifyEmail.${variant}.body`)}
    >
      <div className="space-y-5">
        <p role={isSuccess ? "status" : "alert"} className="sr-only">
          {t(`verifyEmail.${variant}.title`)}
        </p>
        <span
          aria-hidden="true"
          className={cn(
            "grid size-14 place-items-center rounded-full",
            isSuccess ? "bg-success/10 text-success" : "bg-danger/10 text-danger",
          )}
        >
          <Icon
            className={cn("size-7", isSuccess && "checkout-check-draw")}
            strokeWidth={isSuccess ? 2.5 : 2}
          />
        </span>
        {variant === "failed" ? (
          <Button type="button" onClick={onRetry} className="w-full">
            {t("verifyEmail.failed.retry")}
          </Button>
        ) : null}
        {SHOWS_LOGIN.includes(variant) ? (
          <Link
            href={ACCOUNT_LOGIN_HREF}
            className={cn(
              buttonVariants({ variant: isSuccess ? "primary" : "soft", size: "lg" }),
              "w-full",
            )}
          >
            {t("verifyEmail.loginCta")}
          </Link>
        ) : null}
        {SHOWS_RESEND.includes(variant) ? <ResendVerificationForm /> : null}
      </div>
    </AccountFormCard>
  );
};

export default memo(VerifyEmailResult);
