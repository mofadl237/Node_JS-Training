"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useSaveAdminShippingOverrideMutation } from "@/store/dashboardShippingPricingEndpoints";
import {
  adminShippingOverridePayloadSchema,
  adminShippingPricingStateSchema,
} from "@/validation/adminShippingPricing";
import PricingFormFields, { type IPricingFieldValues } from "./PricingFormFields";

type TState = ReturnType<typeof adminShippingPricingStateSchema.parse>;
type TOverride = TState["overrides"][number];
type TBase = { baseCost: string } | null;

interface IProps {
  locationId: string;
  override: TOverride | undefined;
  base: TBase;
  canEdit: boolean;
}

const PricingOverrideFields = ({ locationId, override, base, canEdit }: IProps) => {
  const t = useTranslations();
  const [save, { isLoading }] = useSaveAdminShippingOverrideMutation();
  const [values, setValues] = useState<IPricingFieldValues>({
    baseCost: override?.baseCost ?? base?.baseCost ?? "",
    etaMinDays: String(override?.etaMinDays ?? ""),
    etaMaxDays: String(override?.etaMaxDays ?? ""),
    isActive: override?.isActive ?? false,
    notes: "",
  });

  const handleSave = async () => {
    const parsed = adminShippingOverridePayloadSchema.safeParse({
      baseCost: values.baseCost,
      etaMinDays: values.etaMinDays,
      etaMaxDays: values.etaMaxDays,
      isActive: values.isActive,
    });
    if (!parsed.success) {
      toast.error(t(parsed.error.issues[0]?.path[0] === "baseCost"
        ? "dashboard.validation.decimalFormat" : "dashboard.shipping.pricing.invalidEta"));
      return;
    }
    try {
      await save({ locationId, body: parsed.data }).unwrap();
      toast.success(t("dashboard.shipping.pricing.saved"));
    } catch {
      toast.error(t("dashboard.shipping.errorTitle"));
    }
  };

  return (
    <div className="mt-5 border-t border-ink/10 pt-5">
      <PricingFormFields values={values} onChange={next => setValues({ ...next,
        isActive: next.isActive || next.baseCost !== values.baseCost || next.etaMinDays !== values.etaMinDays || next.etaMaxDays !== values.etaMaxDays,
      })} disabled={!canEdit || isLoading} />
      {canEdit ? (
        <Button type="button" className="mt-5" disabled={!values.isActive && !override?.isActive} isLoading={isLoading} onClick={() => void handleSave()}>
          {t(values.isActive ? "dashboard.shipping.pricing.saveOverride" : "dashboard.shipping.pricing.restore")}
        </Button>
      ) : (
        <p className="mt-4 text-sm text-ink-soft">
          {t("dashboard.shipping.pricing.ownerOnly")}
        </p>
      )}
    </div>
  );
};

export default PricingOverrideFields;
