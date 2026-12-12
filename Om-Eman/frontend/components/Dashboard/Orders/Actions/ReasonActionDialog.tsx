"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { ORDER_ACTION_NOTE_MAX, ORDER_ACTION_REASON_MAX } from "@/validation/adminOrderActionFields";
import { adminOrderReasonFormSchema, type TAdminOrderReasonForm } from "@/validation/adminOrderReasonForm";
import OrderActionTextField from "./OrderActionTextField";

interface IProps {
  title: string;
  body: string;
  actionLabel: string;
  reasonLabel: string;
  noteLabel?: string;
  feedback: ReactNode;
  isBusy: boolean;
  onOpen: () => void;
  onSubmit: (values: TAdminOrderReasonForm) => Promise<boolean>;
}

const DEFAULT_VALUES: TAdminOrderReasonForm = { reason: "", note: "" };

const ReasonActionDialog = ({ title, body, actionLabel, reasonLabel, noteLabel, feedback, isBusy, onOpen, onSubmit }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.orders.actions");
  const { handleSubmit, register, reset, formState: { errors } } = useForm<TAdminOrderReasonForm>({
    resolver: zodResolver(adminOrderReasonFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  // 2- handlers
  const handleOpen = () => {
    reset();
    onOpen();
  };

  const handleConfirm = async () => {
    let isSaved = false;
    await handleSubmit(async (values) => {
      isSaved = await onSubmit(values);
      if (isSaved) reset();
    })();
    return isSaved;
  };

  // 3- render
  return (
    <Dialog
      title={title}
      body={body}
      confirmLabel={actionLabel}
      cancelLabel={t("back")}
      isBusy={isBusy}
      onOpen={handleOpen}
      onConfirm={handleConfirm}
      trigger={(props) => (
        <Button {...props} variant="soft" aria-disabled={isBusy} className="aria-disabled:opacity-50">
          {actionLabel}
        </Button>
      )}
    >
      <div className="mt-4 space-y-3">
        <OrderActionTextField label={reasonLabel} field={register("reason")} maxLength={ORDER_ACTION_REASON_MAX}
          error={errors.reason?.message} isRequired isBusy={isBusy} />
        {noteLabel ? (
          <OrderActionTextField label={noteLabel} field={register("note")} maxLength={ORDER_ACTION_NOTE_MAX}
            error={errors.note?.message} isBusy={isBusy} />
        ) : null}
      </div>
      {feedback}
    </Dialog>
  );
};

export default ReasonActionDialog;
