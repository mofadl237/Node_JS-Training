"use client";

import { useState } from "react";
import { PackageOpen, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/shared/ErrorState";
import { Link } from "@/i18n/navigation";
import { isApiError } from "@/lib/apiError";
import { ACCOUNT_LOGIN_HREF, PRODUCTS_HREF } from "@/lib/routes";
import { useGetAccountOrdersQuery } from "@/store/accountOrdersApi";
import OrderGroup from "./OrderGroup";

interface IProps {
  customerId: string;
}

const AccountOrders = ({ customerId }: IProps) => {
  // 1- state
  const t = useTranslations();
  const [currentPage, setCurrentPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const { currentData, error, isFetching, refetch } = useGetAccountOrdersQuery(
    { customerId, currentPage, historyPage },
    { pollingInterval: 60000, refetchOnMountOrArgChange: true },
  );
  const expired = isApiError(error) && error.status === 401;

  // 3- render
  if (expired || (error && !currentData)) {
    return (
      <ErrorState
        title={t("account.orders.title")}
        body={t(expired ? "account.errors.sessionInvalid" : "account.orders.error")}
        action={expired ? (
          <Link className={buttonVariants()} href={ACCOUNT_LOGIN_HREF}>{t("account.login.title")}</Link>
        ) : <Button onClick={() => refetch()}>{t("errors.retry")}</Button>}
      />
    );
  }

  if (!currentData) {
    return (
      <div role="status" className="min-w-0 space-y-4">
        <span className="sr-only">{t("common.loading")}</span>
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-72 rounded-lg" />
        <Skeleton className="h-36 rounded-lg" />
      </div>
    );
  }

  const { current, history } = currentData;
  return (
    <section aria-labelledby="account-orders" className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="account-orders" className="font-display text-2xl font-bold">{t("account.orders.title")}</h2>
        <Button variant="soft" onClick={() => refetch()} disabled={isFetching} className="rounded-full px-4 text-sm">
          <RefreshCw aria-hidden className={isFetching ? "size-4 motion-safe:animate-spin" : "size-4"} />
          {t("account.orders.refresh")}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{t("account.orders.stale")}</p>}
      {!current.total && !history.total ? (
        <div className="flex flex-col items-center gap-4 rounded-lg bg-surface px-5 py-12 text-center shadow-rest">
          <PackageOpen className="size-14 text-primary" aria-hidden />
          <p className="font-display text-xl">{t("account.orders.empty")}</p>
          <Link href={PRODUCTS_HREF} className={buttonVariants()}>{t("account.actions.continueShopping")}</Link>
        </div>
      ) : (
        <>
          <OrderGroup group={current} kind="current" page={currentPage} onPage={setCurrentPage} />
          <OrderGroup group={history} kind="history" page={historyPage} onPage={setHistoryPage} />
        </>
      )}
    </section>
  );
};

export default AccountOrders;
