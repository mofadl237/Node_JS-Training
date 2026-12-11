"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Shake } from "@/components/Animation/Shake";
import { useFormValues } from "@/hooks/useFormValues";
import { useSaveMerchantSetting } from "@/hooks/useSaveMerchantSetting";
import type { IMerchantSettingState, TIncentiveKind } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import { buildIncentivesPayload } from "@/lib/commerceSettings/buildPayloads";
import type { IIncentiveFormValues } from "@/lib/commerceSettings/formTypes";
import { createPayloadResolver } from "@/lib/commerceSettings/payloadResolver";
import { incentivePreview } from "@/lib/commerceSettings/previewFromForm";
import { incentiveFormDefaults, storedIncentivePart } from "@/lib/commerceSettings/readStored";
import { incentiveFormToCandidate } from "@/lib/commerceSettings/toPayload";
import type { TLocale } from "@/lib/locale";
import { incentivePayloadSchema } from "@/validation/adminMerchantSettingsPayload";
import DateWindowFields from "./DateWindowFields";
import EligibilityFields from "./EligibilityFields";
import IncentiveFields from "./IncentiveFields";
import SaveControls from "./SaveControls";
import SettingPreview from "./SettingPreview";

interface IProps {
  kind: TIncentiveKind;
  setting: IMerchantSettingState;
  locale: TLocale;
}

const IncentiveForm = ({ kind, setting, locale }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.commerce");
  const { save, isSaving, isShaking, shake } = useSaveMerchantSetting("ONLINE_PAYMENT_INCENTIVES");
  const [reason, setReason] = useState("");
  const [defaults] = useState(() => incentiveFormDefaults(storedIncentivePart(setting.value, kind)));
  const form = useForm<IIncentiveFormValues>({
    resolver: createPayloadResolver(incentiveFormToCandidate, incentivePayloadSchema),
    defaultValues: defaults,
  });
  const values = useFormValues(form.control, defaults);
  const previewLines = incentivePreview(kind, values, (iso) => formatCairoDateTime(iso, locale));

  // 2- handlers
  const persist = async (): Promise<boolean> => {
    const built = buildIncentivesPayload(kind, form.getValues(), setting.value);
    if (!built.ok) {
      shake();
      toast.error(t(built.reason === "OTHER_PART_INVALID" ? "otherPartInvalid" : "saveFailed"));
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
        <IncentiveFields
          register={form.register}
          errors={form.formState.errors}
          isPercentage={values.type === "PERCENTAGE"}
          disabled={isSaving}
        />
        <DateWindowFields register={form.register} errors={form.formState.errors} disabled={isSaving} />
        <EligibilityFields
          values={values}
          locale={locale}
          disabled={isSaving}
          hint={t(kind === "product" ? "eligibility.hintProduct" : "eligibility.hintShipping")}
          onChange={(field, ids) => form.setValue(field, ids, { shouldDirty: true })}
        />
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

export default IncentiveForm;
