"use client";

import { memo, useCallback, useRef, useState } from "react";
import type { BaseSyntheticEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import AccountFieldError from "@/components/ECommerce/Account/AccountFieldError";
import AccountFormError from "@/components/ECommerce/Account/AccountFormError";
import AccountFormField from "@/components/ECommerce/Account/AccountFormField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useResendVerification } from "@/hooks/useResendVerification";
import { accountDescribedBy } from "@/lib/accountFormA11y";
import { resendVerificationSchema, type TResendVerificationForm } from "@/validation/customerAuth";

const defaultValues: TResendVerificationForm = { email: "" };

const ResendVerificationForm = () => {
  // 1- state
  const t = useTranslations("account");
  const tRoot = useTranslations();
  const { resend, isResending } = useResendVerification();
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);
  const inFlight = useRef(false);

  const form = useForm<TResendVerificationForm>({
    resolver: zodResolver(resendVerificationSchema),
    defaultValues,
    mode: "onChange",
  });
  const { errors, isSubmitting, isSubmitted, isValid, touchedFields } = form.formState;
  const busy = isSubmitting || isResending;
  const showEmailError = Boolean((touchedFields.email || isSubmitted) && errors.email);

  // 2- handlers
  const onInvalid = useCallback(() => {
    inFlight.current = false;
    setErrorKey("account.errors.validation");
  }, []);

  const submit = useCallback(
    (event?: BaseSyntheticEvent) => {
      if (inFlight.current) return;
      inFlight.current = true;

      void form.handleSubmit(async (values) => {
        setErrorKey(null);
        try {
          const result = await resend(values.email);
          if (result) {
            setErrorKey(result);
            return;
          }
          setIsSent(true);
        } finally {
          inFlight.current = false;
        }
      }, onInvalid)(event);
    },
    [form, onInvalid, resend],
  );

  // 3- render
  if (isSent) {
    return (
      <p role="status" className="animate-fade-up rounded-md bg-success/10 p-3 text-sm text-ink">
        {t("verifyEmail.resend.sent")}
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 border-t border-ink/10 pt-5">
      <div className="space-y-1">
        <h2 className="font-display text-lg text-ink">{t("verifyEmail.resend.title")}</h2>
        <p className="text-sm text-ink-soft">{t("verifyEmail.resend.description")}</p>
      </div>
      <AccountFormError errorKey={errorKey} id="resend-verification-error" />
      <AccountFormField htmlFor="resend-email" label={t("fields.email")}>
        <Input
          id="resend-email"
          type="email"
          autoComplete="email"
          hasError={showEmailError}
          aria-invalid={showEmailError}
          aria-describedby={accountDescribedBy(
            errorKey ? "resend-verification-error" : null,
            showEmailError ? "resend-email-error" : null,
          )}
          disabled={busy}
          {...form.register("email")}
        />
        <AccountFieldError
          id="resend-email-error"
          message={showEmailError ? tRoot("account.errors.validation") : undefined}
        />
      </AccountFormField>
      <Button
        type="submit"
        variant="soft"
        isLoading={busy}
        disabled={!isValid}
        className="w-full transition-all duration-200 hover:shadow-hover"
      >
        {t("verifyEmail.resend.submit")}
      </Button>
    </form>
  );
};

export default memo(ResendVerificationForm);
