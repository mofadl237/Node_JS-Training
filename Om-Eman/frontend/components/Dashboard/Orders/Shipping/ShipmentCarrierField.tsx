"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import type { UseFormRegisterReturn } from "react-hook-form";
import { FormSelect } from "@/components/Dashboard/Products/Form/FormSelect";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { IShippingCarrier } from "@/interface";
import OrderActionFieldError from "../Actions/OrderActionFieldError";

interface IProps {
  carriers: readonly IShippingCarrier[];
  field: UseFormRegisterReturn;
  isLoading: boolean;
  isBusy: boolean;
  loadError?: string;
  fieldError?: string;
  onRetry: () => void;
}

const ShipmentCarrierField = ({ carriers, field, isLoading, isBusy, loadError, fieldError, onRetry }: IProps) => {
  // 1- state
  const id = useId();
  const t = useTranslations();

  // 3- render
  if (isLoading) return (
    <div className="space-y-1.5" role="status">
      <p className="text-sm text-ink-soft">{t("dashboard.orders.shipments.carriersLoading")}</p>
      <Skeleton className="h-11 w-full" />
    </div>
  );

  if (loadError || !carriers.length) return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-surface-2 p-3">
      <p role={loadError ? "alert" : "status"} className="text-sm text-ink-soft">
        {t(loadError ?? "dashboard.orders.shipments.carriersEmpty")}
      </p>
      <Button variant="ghost" onClick={onRetry} disabled={isBusy}>{t("dashboard.orders.shipments.carriersRetry")}</Button>
    </div>
  );

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {t("dashboard.orders.shipments.carrierRequired")}
      </label>
      <FormSelect {...field} id={id} required disabled={isBusy} hasError={Boolean(fieldError)}
        aria-invalid={Boolean(fieldError)} aria-describedby={fieldError ? `${id}-error` : undefined}>
        <option value="">{t("dashboard.orders.shipments.pickCarrier")}</option>
        {carriers.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </FormSelect>
      {fieldError ? <OrderActionFieldError id={`${id}-error`} error={fieldError} /> : null}
    </div>
  );
};

export default ShipmentCarrierField;
