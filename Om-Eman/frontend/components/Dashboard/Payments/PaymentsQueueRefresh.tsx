"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";

const PaymentsQueueRefresh = () => {
  // 1- state
  const t = useTranslations("dashboard.paymentQueue");
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();

  // 2- handlers
  const handleRefresh = () => startRefresh(() => router.refresh());

  // 3- render
  return (
    <Button variant="soft" onClick={handleRefresh} isLoading={isRefreshing}>
      <RotateCw aria-hidden="true" className="size-4" />
      {t("refresh")}
    </Button>
  );
};

export default PaymentsQueueRefresh;
