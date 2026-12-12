"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { ORDER_ACTION_NOTE_MAX } from "@/validation/adminOrderActionFields";
import { SHIPMENT_TRACKING_MAX } from "@/validation/adminShipmentActions";
import type { TShipmentCreateForm, TShipmentCreateFormInput } from "@/validation/adminShipmentCreateForm";
import OrderActionInput from "../Actions/OrderActionInput";
import OrderActionTextField from "../Actions/OrderActionTextField";

interface IProps {
  form: UseFormReturn<TShipmentCreateFormInput, unknown, TShipmentCreateForm>;
  isCod: boolean;
  isBusy: boolean;
}

const ShipmentDetailsFields = ({ form, isCod, isBusy }: IProps) => {
  // 1- state
  const t = useTranslations();
  const { register, formState: { errors } } = form;
  const currency = t("common.currencyEgp");

  // 3- render
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <OrderActionInput label={t("dashboard.orders.shipments.expectedCostField", { currency })} field={register("expectedCost")}
        required readOnly={isBusy} inputMode="decimal" dir="ltr" error={errors.expectedCost?.message} />
      {isCod ? (
        <OrderActionInput label={t("dashboard.orders.shipments.codAmountField", { currency })} field={register("codAmount")}
          readOnly={isBusy} inputMode="decimal" dir="ltr" error={errors.codAmount?.message}
          hint={t("dashboard.orders.shipments.codPrefillHint")} />
      ) : null}
      <OrderActionInput label={t("dashboard.orders.shipments.etaMinField")} field={register("etaMinDays")}
        readOnly={isBusy} inputMode="numeric" dir="ltr" error={errors.etaMinDays?.message} />
      <OrderActionInput label={t("dashboard.orders.shipments.etaMaxField")} field={register("etaMaxDays")}
        readOnly={isBusy} inputMode="numeric" dir="ltr" error={errors.etaMaxDays?.message} />
      <div className="sm:col-span-2">
        <OrderActionInput label={t("dashboard.orders.shipments.tracking")} field={register("trackingNumber")}
          readOnly={isBusy} maxLength={SHIPMENT_TRACKING_MAX} dir="ltr" error={errors.trackingNumber?.message} />
      </div>
      <div className="sm:col-span-2">
        <OrderActionTextField label={t("dashboard.orders.actions.optionalNote")} field={register("notes")}
          isBusy={isBusy} maxLength={ORDER_ACTION_NOTE_MAX} error={errors.notes?.message} />
      </div>
    </div>
  );
};

export default ShipmentDetailsFields;
