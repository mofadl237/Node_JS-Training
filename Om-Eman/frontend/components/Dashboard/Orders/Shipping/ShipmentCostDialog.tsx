"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import { useOrderActionFeedback } from "@/hooks/useOrderActionFeedback";
import { normalizeArabicDigits } from "@/lib/normalizeDigits";
import { useRecordShipmentCostMutation } from "@/store/dashboardShipmentEndpoints";
import { shipmentCostSchema } from "@/validation/adminShipmentActions";
import OrderActionDialog from "../Actions/OrderActionDialog";

interface IProps { id: string; cost: string }

const ShipmentCostDialog = ({ id, cost }: IProps) => {
  const t = useTranslations("dashboard.orders.shipments");
  const [value, setValue] = useState(cost);
  const [save] = useRecordShipmentCostMutation();
  const { isBusy, feedback, clearFeedback, submit } = useOrderActionFeedback();
  const actualCost = normalizeArabicDigits(value.trim()).replace("٫", ".");
  const valid = shipmentCostSchema.safeParse({ actualCost }).success;

  return (
    <OrderActionDialog title={t("recordCost")} body={t("costHint")} actionLabel={t("recordCost")}
      isBusy={isBusy} feedback={feedback} isConfirmDisabled={!valid} onOpen={() => { clearFeedback(); setValue(cost); }}
      onConfirm={() => submit(() => save({ id, actualCost }).unwrap(), t("costSaved"))}>
      <Input className="mt-4" aria-label={t("actualCost")} inputMode="decimal" dir="ltr" value={value} hasError={!valid}
        onChange={(event) => setValue(event.target.value)} />
      {!valid && <p className="text-sm text-danger">{t("validation.decimal")}</p>}
    </OrderActionDialog>
  );
};

export default ShipmentCostDialog;
