"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Shake } from "@/components/Animation/Shake";
import { Input } from "@/components/ui/Input";
import { useFormValues } from "@/hooks/useFormValues";
import { useSaveMerchantSetting } from "@/hooks/useSaveMerchantSetting";
import type { IMerchantSettingState } from "@/interface";
import { buildThresholdPayload } from "@/lib/commerceSettings/buildPayloads";
import type { IThresholdFormValues } from "@/lib/commerceSettings/formTypes";
import { createPayloadResolver } from "@/lib/commerceSettings/payloadResolver";
import { thresholdPreview } from "@/lib/commerceSettings/previewFromForm";
import { thresholdFormDefaults } from "@/lib/commerceSettings/readStored";
import { thresholdFormToCandidate } from "@/lib/commerceSettings/toPayload";
import { thresholdPayloadSchema } from "@/validation/adminMerchantSettingsPayload";
import { FormCheckbox } from "../Products/Form/FormCheckbox";
import FieldRow from "./FieldRow";
import SaveControls from "./SaveControls";
import SettingPreview from "./SettingPreview";

interface IProps {
  setting: IMerchantSettingState;
}

const ThresholdForm = ({ setting }: IProps) => {
  // 1- state
  const t = useTranslations();
  const { save, isSaving, isShaking, shake } = useSaveMerchantSetting("FREE_SHIPPING_THRESHOLD");
  const [reason, setReason] = useState("");
  const [defaults] = useState(() => thresholdFormDefaults(setting.value));
  const form = useForm<IThresholdFormValues>({
    resolver: createPayloadResolver(thresholdFormToCandidate, thresholdPayloadSchema),
    defaultValues: defaults,
  });
  const values = useFormValues(form.control, defaults);
  const previewLines = thresholdPreview(values);
  const amountError = form.formState.errors.amount?.message;

  // 2- handlers
  const persist = async (): Promise<boolean> => {
    const built = buildThresholdPayload(form.getValues());
    if (!built.ok) {
      shake();
      return false;
    }
    return save(built.payload, reason.trim() || undefined);
  };
  const validate = async (): Promise<boolean> => {
    const isValid = await form.trigger();
    if (!isValid) shake();
    return isValid;
  };
  const onSubmit = form.handleSubmit(
    async () => {
      await persist();
    },
    () => shake(),
  );

  // 3- render
  return (
    <Shake isShaking={isShaking}>
      <form className="space-y-5" onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium text-ink sm:col-span-2">
            <FormCheckbox disabled={isSaving} {...form.register("enabled")} />
            {t("dashboard.commerce.fields.enabled")}
          </label>
          <FieldRow
            label={t("dashboard.commerce.fields.amount")}
            hint={t("dashboard.commerce.fields.amountHint")}
            error={amountError ? t(amountError) : undefined}
          >
            <Input
              dir="ltr"
              inputMode="decimal"
              hasError={Boolean(amountError)}
              disabled={isSaving}
              {...form.register("amount")}
            />
          </FieldRow>
        </div>
        <SettingPreview lines={previewLines} />
        <SaveControls
          needsConfirm={values.enabled}
          isSaving={isSaving}
          disabled={false}
          reason={reason}
          onReasonChange={setReason}
          previewLines={previewLines}
          onValidate={validate}
          onConfirm={persist}
        />
      </form>
    </Shake>
  );
};

export default ThresholdForm;
