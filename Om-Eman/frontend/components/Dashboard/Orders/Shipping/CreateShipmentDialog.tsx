"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useShipmentActions } from "@/hooks/useShipmentActions";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { initialShipmentForm, shipmentCreateBodyFromForm } from "@/lib/shipmentCreateFormValues";
import { useLazyGetAdminShippingCarriersQuery } from "@/store/dashboardShipmentEndpoints";
import { adminShipmentCreateFormSchema, type TShipmentCreateForm, type TShipmentCreateFormInput } from "@/validation/adminShipmentCreateForm";
import OrderActionDialog from "../Actions/OrderActionDialog";
import ShipmentCarrierField from "./ShipmentCarrierField";
import ShipmentDetailsFields from "./ShipmentDetailsFields";

interface IProps {
  orderId: string;
  codDefault: string | null;
  grandTotal: string;
  shipping: string;
  allowInvoice: boolean;
}

const CreateShipmentDialog = ({ orderId, codDefault, grandTotal, shipping, allowInvoice }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.shipments");
  const [issueInvoice, setIssueInvoice] = useState(allowInvoice);
  const { isBusy, feedback, clearFeedback, create } = useShipmentActions();
  const [loadCarriers, carrierQuery] = useLazyGetAdminShippingCarriersQuery();
  const form = useForm<TShipmentCreateFormInput, unknown, TShipmentCreateForm>({
    resolver: zodResolver(adminShipmentCreateFormSchema),
    defaultValues: initialShipmentForm(codDefault, shipping),
  });
  const carriers = carrierQuery.data?.data.filter((carrier) => carrier.isActive) ?? [];
  const canSubmit = carrierQuery.isSuccess && !carrierQuery.isFetching && !carrierQuery.isError && carriers.length > 0;
  const isCod = codDefault !== null;

  // 2- handlers
  const handleLoad = () => { void loadCarriers(); };
  const handleOpen = () => {
    setIssueInvoice(allowInvoice);
    clearFeedback();
    form.reset(initialShipmentForm(codDefault, shipping));
    handleLoad();
  };
  const handleConfirm = async () => {
    if (!canSubmit) return false;
    let isSaved = false;
    await form.handleSubmit(async (values) => {
      if (!carriers.some(({ id }) => id === values.carrierId)) {
        form.setError("carrierId", { message: "dashboard.orders.shipments.validation.activeCarrier" }, { shouldFocus: true });
        return;
      }
      clearFeedback();
      isSaved = await create({ ...shipmentCreateBodyFromForm(orderId, isCod, values), issueInvoice: allowInvoice && issueInvoice });
      if (isSaved) form.reset(initialShipmentForm(codDefault, shipping));
    })();
    return isSaved;
  };

  // 3- render
  return (
    <OrderActionDialog size="lg" title={t("createTitle")} body={t("createBody")} actionLabel={t("create")}
      isBusy={isBusy} isConfirmDisabled={!canSubmit} onOpen={handleOpen} onConfirm={handleConfirm} feedback={feedback}>
      <div className="mt-4 space-y-3">
        <p className="rounded-md bg-primary/10 p-3 font-semibold">{t("orderTotal", { grandTotal, shipping })}</p>
        {!isCod && <p className="text-sm text-ink-soft">{t("noCollection")}</p>}
        <ShipmentCarrierField carriers={carriers} field={form.register("carrierId")} isBusy={isBusy}
          isLoading={carrierQuery.isFetching || carrierQuery.isUninitialized}
          loadError={carrierQuery.isError ? resolveAdminErrorKey(carrierQuery.error) : undefined}
          fieldError={form.formState.errors.carrierId?.message} onRetry={handleLoad} />
        <ShipmentDetailsFields form={form} isCod={isCod} isBusy={isBusy} />
        {allowInvoice && (
          <label className="flex cursor-pointer items-start gap-3 rounded-md bg-card-1 p-3 text-sm">
            <input type="checkbox" checked={issueInvoice} disabled={isBusy} className="size-5 shrink-0 accent-primary"
              onChange={(event) => setIssueInvoice(event.target.checked)} />
            <span><strong className="block">{t("issueInvoice")}</strong>{t("issueHint")}</span>
          </label>
        )}
      </div>
    </OrderActionDialog>
  );
};

export default CreateShipmentDialog;
