"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { adminShippingPricingStateSchema } from "@/validation/adminShippingPricing";
import PricingOverrideFields from "./PricingOverrideFields";
import GovernorateLocations from "./GovernorateLocations";

interface IProps {
  state: ReturnType<typeof adminShippingPricingStateSchema.parse>;
  canEdit: boolean;
}

const PricingOverrideForm = ({ state, canEdit }: IProps) => {
  const t = useTranslations();
  const locale = useLocale();
  const [selected, setSelected] = useState("");
  const name = locale === "ar" ? "nameAr" : "nameEn";
  const rows = [...state.governorates].sort((a, b) => a[name].localeCompare(b[name], locale));
  const prices = new Map(state.overrides.map((item) => [item.locationId, item]));

  return (
    <section className="rounded-md border border-ink/10 bg-surface p-4 shadow-sm sm:p-5">
      <h2 className="font-display text-xl text-ink">
        {t("dashboard.shipping.pricing.overrideTitle")} ({rows.length})
      </h2>
      <p className="mt-2 text-sm text-ink-soft">{t("dashboard.shipping.pricing.overrideSubtitle")}</p>
      {!state.base?.isActive && <p className="mt-2 text-danger">{t("dashboard.shipping.pricing.paused")}</p>}
      {!rows.length && <p role="alert">{t("dashboard.shipping.pricing.retryHint")}</p>}
      <ul className="mt-4 divide-y divide-ink/10">
        {rows.map((row) => {
          const override = prices.get(row.id);
          const price = override?.isActive ? override : state.base;
          const open = selected === row.id;
          return (
            <li key={row.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-sm px-2 py-3 text-start transition-colors hover:bg-surface-2 aria-expanded:bg-primary/10"
                aria-expanded={open}
                onClick={() => setSelected(open ? "" : row.id)}
              >
                <span className="flex-1 font-medium text-ink">{row[name]}</span>
                <span className={cn("text-xs text-ink-soft", override?.isActive && "text-primary")}>
                  {t(override?.isActive ? "dashboard.shipping.pricing.currentOverride" : "dashboard.shipping.pricing.useBase")}
                </span>
                <span className="font-semibold tabular-nums text-ink">{price?.baseCost} {t("common.currencyEgp")}</span>
                <ChevronDown aria-hidden className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")} />
              </button>
              {open && (
                <div className="px-2 pb-5 motion-safe:animate-page-in">
                  <PricingOverrideFields
                    key={`${price?.baseCost}-${override?.etaMinDays}-${override?.etaMaxDays}-${override?.isActive}`}
                    locationId={row.id}
                    override={override}
                    base={state.base}
                    canEdit={canEdit}
                  />
                  {price && <GovernorateLocations governorateId={row.id} inherited={price.baseCost} prices={prices} canEdit={canEdit} />}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default PricingOverrideForm;
