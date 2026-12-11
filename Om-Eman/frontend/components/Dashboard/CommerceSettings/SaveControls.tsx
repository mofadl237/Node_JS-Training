"use client";

import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Dialog from "@/components/ui/Dialog";
import type { IPreviewLine } from "@/lib/commerceSettings/preview";
import FieldRow from "./FieldRow";

interface IProps {
  needsConfirm: boolean;
  isSaving: boolean;
  disabled: boolean;
  reason: string;
  onReasonChange: (value: string) => void;
  previewLines: IPreviewLine[] | null;
  onValidate: () => Promise<boolean>;
  onConfirm: () => Promise<boolean>;
}

const REASON_MAX = 1000;

// Enabling a benefit is a customer-facing financial promise, so it is saved
// only after an explicit Dialog confirmation (never window.confirm). Disabling
// saves directly.
const SaveControls = ({
  needsConfirm,
  isSaving,
  disabled,
  reason,
  onReasonChange,
  previewLines,
  onValidate,
  onConfirm,
}: IProps) => {
  // 1- state
  const t = useTranslations();
  const currency = t("common.currencyEgp");
  const body = [
    t("dashboard.commerce.confirm.body"),
    ...(previewLines ?? []).map((line) =>
      t(`dashboard.commerce.preview.${line.key}`, { ...line.values, currency }),
    ),
  ].join(" ");

  // 2- handlers

  // 3- render
  return (
    <div className="space-y-3">
      <FieldRow label={t("dashboard.commerce.reason.label")} hint={t("dashboard.commerce.reason.hint")}>
        <Input
          maxLength={REASON_MAX}
          value={reason}
          disabled={disabled}
          onChange={(event) => onReasonChange(event.target.value)}
        />
      </FieldRow>
      <div className="flex justify-end">
        {needsConfirm ? (
          <Dialog
            title={t("dashboard.commerce.confirm.title")}
            body={body}
            confirmLabel={t("dashboard.commerce.confirm.confirm")}
            cancelLabel={t("dashboard.commerce.confirm.cancel")}
            isBusy={isSaving}
            onConfirm={onConfirm}
            trigger={(props) => (
              <button
                ref={props.ref}
                type="button"
                aria-expanded={props["aria-expanded"]}
                aria-controls={props["aria-controls"]}
                disabled={disabled || isSaving}
                className={buttonVariants()}
                onClick={async () => {
                  if (await onValidate()) props.onClick();
                }}
              >
                {t("dashboard.commerce.save")}
              </button>
            )}
          />
        ) : (
          <Button type="submit" disabled={disabled} isLoading={isSaving}>
            {t("dashboard.commerce.save")}
          </Button>
        )}
      </div>
    </div>
  );
};

export default SaveControls;
