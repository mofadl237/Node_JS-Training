"use client";

import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGetAdminShippingPricingQuery } from "@/store/dashboardShippingPricingEndpoints";
import PricingBaseForm from "./PricingBaseForm";
import PricingOverrideForm from "./PricingOverrideForm";

interface IProps {
  canEditPricing: boolean;
}

const PricingPanel = ({ canEditPricing }: IProps) => {
  const t = useTranslations();
  const { data, isLoading, isError } = useGetAdminShippingPricingQuery();

  if (isLoading) {
    return (
      <div className="space-y-4" role="status" aria-label={t("dashboard.shipping.pricing.loading")}>
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        title={t("dashboard.shipping.pricing.errorTitle")}
        body={t("dashboard.shipping.pricing.retryHint")}
      />
    );
  }

  const state = data.data;
  const baseKey = state.base
    ? `${state.base.baseCost}-${state.base.etaMinDays}-${state.base.etaMaxDays}-${state.base.isActive}-${state.base.notes ?? ""}`
    : "empty";

  return (
    <div className="space-y-6">
      <PricingBaseForm key={baseKey} base={state.base} canEdit={canEditPricing} />
      {state.base && <PricingOverrideForm state={state} canEdit={canEditPricing} />}
    </div>
  );
};

export default PricingPanel;
