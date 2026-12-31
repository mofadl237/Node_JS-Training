"use client";

import { memo, useCallback } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import AccountState from "@/components/ECommerce/Account/AccountState";
import AccountWelcome from "./AccountWelcome";
import { useRouter } from "@/i18n/navigation";
import { useCustomerAuth } from "@/hooks/useCustomerAuth";
import { ACCOUNT_LOGIN_HREF } from "@/lib/routes";

const AccountSection = () => {
  const t = useTranslations("account");
  const tRoot = useTranslations();
  const router = useRouter();
  const { customer, errorKey, isLoggingOut, logout, refetchProfile, status } = useCustomerAuth();

  const handleLogout = useCallback(async () => {
    const result = await logout();
    if (result) {
      toast.error(tRoot(result));
      return;
    }
    toast.success(t("status.loggedOut"));
    router.replace(ACCOUNT_LOGIN_HREF);
  }, [logout, router, t, tRoot]);

  const handleRetry = useCallback(() => {
    refetchProfile();
  }, [refetchProfile]);

  return (
    <div className="space-y-6">
      {status === "authenticated" && customer ? <AccountWelcome customer={customer} /> :
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">{t("title")}</h1>}
      <AccountState
        customer={customer}
        errorKey={errorKey}
        isLoggingOut={isLoggingOut}
        onLogout={handleLogout}
        onRetry={handleRetry}
        status={status}
      />
    </div>
  );
};

export default memo(AccountSection);
