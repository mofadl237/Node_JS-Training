"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useShipmentActions } from "@/hooks/useShipmentActions";
import { adminCodSettlementBodySchema, COD_SETTLEMENT_REFERENCE_MAX, type TAdminCodSettlementBody } from "@/validation/adminShipmentActions";
import OrderActionDialog from "../Actions/OrderActionDialog";
import OrderActionInput from "../Actions/OrderActionInput";
import OrderMoney from "../OrderMoney";

interface IProps {
  shipmentId: string;
  amount: string;
}

const CodSettlementDialog = ({ shipmentId, amount }: IProps) => {
  // 1- state
  const t = useTranslations();
  const { isBusy, clearFeedback, feedback, settle } = useShipmentActions();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<TAdminCodSettlementBody>({
    resolver: zodResolver(adminCodSettlementBodySchema),
    defaultValues: { reference: "" },
  });

  // 2- handlers
  const handleOpen = () => {
    reset();
    clearFeedback();
  };
  const handleConfirm = async () => {
    let isSaved = false;
    await handleSubmit(async (body) => {
      clearFeedback();
      isSaved = await settle(shipmentId, body);
      if (isSaved) reset();
    })();
    return isSaved;
  };

  // 3- render
  return (
    <OrderActionDialog title={t("dashboard.orders.shipments.settleTitle")} body={t("dashboard.orders.shipments.settleBody")}
      actionLabel={t("dashboard.orders.shipments.settle")} onOpen={handleOpen} onConfirm={handleConfirm}
      feedback={feedback} isBusy={isBusy}>
      <div className="mt-4 space-y-3">
        <p className="text-sm font-semibold text-ink">
          {t("dashboard.orders.shipments.codAmount")}: <OrderMoney amount={amount} currency={t("common.currencyEgp")} />
        </p>
        <OrderActionInput field={register("reference")} label={t("dashboard.orders.shipments.settlementReferenceRequired")}
          maxLength={COD_SETTLEMENT_REFERENCE_MAX} dir="ltr" required readOnly={isBusy} error={errors.reference?.message} />
      </div>
    </OrderActionDialog>
  );
};

export default CodSettlementDialog;
