"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Shake } from "@/components/Animation/Shake";
import { useFormValues } from "@/hooks/useFormValues";
import { useSaveMerchantSetting } from "@/hooks/useSaveMerchantSetting";
import type { IMerchantSettingState } from "@/interface";
import { buildProductFreeShippingPayload } from "@/lib/commerceSettings/buildPayloads";
import type { IProductFreeShippingFormValues } from "@/lib/commerceSettings/formTypes";
import { createPayloadResolver } from "@/lib/commerceSettings/payloadResolver";
import { productFreeShippingPreview } from "@/lib/commerceSettings/previewFromForm";
import { productFreeShippingFormDefaults } from "@/lib/commerceSettings/readStored";
import { productFreeShippingFormToCandidate } from "@/lib/commerceSettings/toPayload";
import type { TLocale } from "@/lib/locale";
import { productFreeShippingPayloadSchema } from "@/validation/adminMerchantSettingsPayload";
import { FormCheckbox } from "../Products/Form/FormCheckbox";
import EligibilityFields from "./EligibilityFields";
import SaveControls from "./SaveControls";
import SettingPreview from "./SettingPreview";

interface IProps {
  setting: IMerchantSettingState;
  locale: TLocale;
}

const ProductFreeShippingForm = ({ setting, locale }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.commerce");
  const tRoot = useTranslations();
  const { save, isSaving, isShaking, shake } = useSaveMerchantSetting("PRODUCT_FREE_SHIPPING");
  const [reason, setReason] = useState("");
  const [defaults] = useState(() => productFreeShippingFormDefaults(setting.value));
  const form = useForm<IProductFreeShippingFormValues>({
    resolver: createPayloadResolver(productFreeShippingFormToCandidate, productFreeShippingPayloadSchema),
    defaultValues: defaults,
  });
  const values = useFormValues(form.control, defaults);
  const previewLines = productFreeShippingPreview(values);
  const selectorError = form.formState.errors.productIds?.message;

  // 2- handlers
  const persist = async (): Promise<boolean> => {
    const built = buildProductFreeShippingPayload(form.getValues());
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
        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <FormCheckbox disabled={isSaving} {...form.register("enabled")} />
          {t("fields.enabled")}
        </label>
        <EligibilityFields
          values={values}
          locale={locale}
          disabled={isSaving}
          hint={t("eligibility.hintProductFree")}
          onChange={(field, ids) => form.setValue(field, ids, { shouldDirty: true })}
        />
        {selectorError ? (
          <p role="alert" className="text-sm text-danger">
            {tRoot(selectorError)}
          </p>
        ) : null}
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

export default ProductFreeShippingForm;
