"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormSelect } from "@/components/Dashboard/Products/Form/FormSelect";
import { SELECT_CLASS, FORM_CONTROL_INTERACTION_CLASS } from "@/components/Dashboard/Products/Form/formControlClass";
import { cn } from "@/lib/utils";
import type { adminShippingPricingStateSchema } from "@/validation/adminShippingPricing";
import PricingOverrideFields from "./PricingOverrideFields";

type TState = ReturnType<typeof adminShippingPricingStateSchema.parse>;

interface IProps {
  state: TState;
  canEdit: boolean;
}

const PricingOverrideForm = ({ state, canEdit }: IProps) => {
  const t = useTranslations();
  const locale = useLocale();
  const [selected, setSelected] = useState(
    state.overrides[0]?.locationId ?? state.governorates[0]?.id ?? "",
  );
  const override = state.overrides.find((item) => item.locationId === selected);
  const nameOf = (item: { nameAr: string; nameEn: string }) =>
    locale === "ar" ? item.nameAr : item.nameEn;

  return (
    <section className="rounded-sm border border-ink/10 bg-surface p-5 shadow-sm transition-shadow duration-150 hover:shadow-md">
      <h2 className="font-display text-xl text-ink">
        {t("dashboard.shipping.pricing.overrideTitle")}
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        {t("dashboard.shipping.pricing.overrideSubtitle")}
      </p>

      {state.overrides.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {state.overrides.map((item) => (
            <span
              key={item.locationId}
              className="rounded-full border border-ink/10 bg-surface-2 px-3 py-1 text-xs text-ink"
            >
              {nameOf(item)}: {item.isActive ? item.baseCost : t("dashboard.shipping.pricing.useBase")}
            </span>
          ))}
        </div>
      ) : null}

      <label className="mt-5 block text-sm font-medium text-ink">
        {t("dashboard.shipping.pricing.governorate")}
        <FormSelect
          className={cn(SELECT_CLASS, FORM_CONTROL_INTERACTION_CLASS, "mt-1")}
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        >
          <option value="">{t("dashboard.shipping.pricing.chooseGovernorate")}</option>
          {state.governorates.map((item) => (
            <option key={item.id} value={item.id}>
              {nameOf(item)}
            </option>
          ))}
        </FormSelect>
      </label>

      {selected ? (
        <PricingOverrideFields
          key={`${selected}-${override?.baseCost ?? "base"}-${override?.isActive ?? false}`}
          locationId={selected}
          override={override}
          base={state.base}
          canEdit={canEdit}
        />
      ) : null}
    </section>
  );
};

export default PricingOverrideForm;
