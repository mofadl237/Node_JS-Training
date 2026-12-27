"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import InvoicePdfActions from "./InvoicePdfActions";
import type { IInvoiceView } from "@/interface";
import { useGetDeliveryQuery, useRetryDeliveryMutation } from "@/store/dashboardDeliveryEndpoints";

interface IProps { invoice: IInvoiceView; giftUrl?: string }

const InvoiceDelivery = ({ invoice, giftUrl }: IProps) => {
  const t = useTranslations("dashboard.orders.invoice");
  const { currentData, isFetching, isError, refetch } = useGetDeliveryQuery(invoice.id);
  const [retry, { isLoading }] = useRetryDeliveryMutation();
  const rows = currentData?.data ?? [];
  const pending = rows.some((row) => row.status === "PENDING");
  const failed = rows.some((row) => row.status === "FAILED" || row.status === "UNKNOWN");

  useEffect(() => {
    if (!pending || isFetching || isError) return;
    const timer = setTimeout(() => void refetch(), 5000);
    return () => clearTimeout(timer);
  }, [isError, isFetching, pending, refetch]);

  const handleRetry = async () => {
    try {
      await retry(invoice.id).unwrap();
      void refetch();
    } catch { toast.error(t("dispatchError")); }
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md bg-paper p-3 text-sm" role="status">
      {rows.map(({ channel, status }) => (
        <span key={channel} className={status === "FAILED" ? "text-danger" : "text-ink-soft"}>
          {t(`dispatch.${channel}`)}: {t(`dispatch.${status}`)}
        </span>
      ))}
      {isError && <Button size="sm" variant="soft" onClick={() => refetch()}>{t("dispatchError")}</Button>}
      {failed && <Button size="sm" isLoading={isLoading} onClick={handleRetry}>{t("retry")}</Button>}
      <InvoicePdfActions key={invoice.id} invoice={invoice} giftUrl={giftUrl} />
    </div>
  );
};

export default InvoiceDelivery;
