"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useSaveAdminShippingBaseMutation } from "@/store/dashboardShippingPricingEndpoints";
import {
  adminShippingBasePayloadSchema,
  adminShippingPricingStateSchema,
} from "@/validation/adminShippingPricing";
import PricingFormFields, { type IPricingFieldValues } from "./PricingFormFields";

type TBase = ReturnType<typeof adminShippingPricingStateSchema.parse>["base"];

interface IProps {
  base: TBase;
  canEdit: boolean;
}

const PricingBaseForm = ({ base, canEdit }: IProps) => {
  const t = useTranslations();
  const [save, { isLoading }] = useSaveAdminShippingBaseMutation();
  const [values, setValues] = useState<IPricingFieldValues>({
    baseCost: base?.baseCost ?? "",
    etaMinDays: String(base?.etaMinDays ?? ""),
    etaMaxDays: String(base?.etaMaxDays ?? ""),
    isActive: base?.isActive ?? true,
    notes: base?.notes ?? "",
  });

  const handleSave = async () => {
    const parsed = adminShippingBasePayloadSchema.safeParse({
      baseCost: values.baseCost,
      etaMinDays: values.etaMinDays,
      etaMaxDays: values.etaMaxDays,
      isActive: values.isActive,
      notes: values.notes ? values.notes : undefined,
    });
    if (!parsed.success) {
      toast.error(t(parsed.error.issues[0]?.path[0] === "baseCost"
        ? "dashboard.validation.decimalFormat" : "dashboard.shipping.pricing.invalidEta"));
      return;
    }
    try {
      await save(parsed.data).unwrap();
      toast.success(t("dashboard.shipping.pricing.saved"));
    } catch {
      toast.error(t("dashboard.shipping.errorTitle"));
    }
  };

  return (
    <section className="rounded-sm border border-ink/10 bg-surface p-5 shadow-sm transition-shadow duration-150 hover:shadow-md">
      <h2 className="font-display text-xl text-ink">
        {t("dashboard.shipping.pricing.baseTitle")}
      </h2>
      {!base ? (
        <p className="mt-2 text-sm text-ink-soft">
          {t("dashboard.shipping.pricing.baseEmpty")}
        </p>
      ) : null}
      <div className="mt-4">
        <PricingFormFields
          values={values}
          onChange={setValues}
          disabled={!canEdit || isLoading}
          includeNotes
        />
      </div>
      {canEdit ? (
        <Button type="button" className="mt-5" isLoading={isLoading} onClick={() => void handleSave()}>
          {t("dashboard.shipping.pricing.saveBase")}
        </Button>
      ) : (
        <p className="mt-4 text-sm text-ink-soft">
          {t("dashboard.shipping.pricing.ownerOnly")}
        </p>
      )}
    </section>
  );
};

export default PricingBaseForm;
