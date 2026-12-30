"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormSelect } from "@/components/Dashboard/Products/Form/FormSelect";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { getEgyptAddressOptions } from "@/lib/egyptAddresses";
import { useGetEgyptLocationsQuery } from "@/store/egyptLocationsApi";
import type { adminShippingPricingStateSchema } from "@/validation/adminShippingPricing";
import PricingOverrideFields from "./PricingOverrideFields";

type TPrice = ReturnType<typeof adminShippingPricingStateSchema.parse>["overrides"][number];

interface IProps {
  governorateId: string;
  inherited: string;
  prices: ReadonlyMap<string, TPrice>;
  canEdit: boolean;
}

const GovernorateLocations = ({ governorateId, inherited, prices, canEdit }: IProps) => {
  const t = useTranslations();
  const locale = useLocale() === "ar" ? "ar" : "en";
  const [city, setCity] = useState("");
  const [village, setVillage] = useState("");
  const { data, isLoading, refetch } = useGetEgyptLocationsQuery();
  const cities = useMemo(() => getEgyptAddressOptions(
    data?.locations ?? [], governorateId, "district", locale,
  ), [data, governorateId, locale]);
  const villages = useMemo(() => city ? getEgyptAddressOptions(
    data?.locations ?? [], city, "shiyakha", locale,
  ) : [], [data, city, locale]);

  if (isLoading) return <Skeleton className="mt-4 h-12 w-full" />;
  if (!data) return (
    <Button className="mt-4" type="button" variant="soft" onClick={() => void refetch()}>
      {t("checkout.retryLocations")}
    </Button>
  );

  const effective = (id: string, parent: string) => {
    const price = prices.get(id);
    return price?.isActive ? price.baseCost : parent;
  };
  const cityCost = effective(city, inherited);
  const editor = (id: string, parent: string) => {
    const rule = prices.get(id);
    return <section className="rounded-xl bg-surface p-4 motion-safe:animate-page-in">
      <p className="flex flex-wrap justify-between gap-2 font-semibold text-primary">
        <span>{t(rule?.isActive ? "dashboard.shipping.pricing.currentOverride" : "dashboard.shipping.pricing.inherited")}</span>
        <span>{effective(id, parent)} {t("common.currencyEgp")}</span>
      </p>
      <PricingOverrideFields key={`${id}:${parent}:${rule?.baseCost}:${rule?.isActive}:${rule?.etaMinDays}:${rule?.etaMaxDays}`}
        locationId={id} override={rule} base={{ baseCost: parent }} canEdit={canEdit} />
    </section>;
  };
  return (
    <div className="mt-4 space-y-3 rounded-md bg-surface-2 p-4 text-sm">
      <label className="block font-medium">
        {t("dashboard.shipping.pricing.coveredAreas")} ({cities.length})
        <FormSelect className="mt-2 w-full" value={city} onChange={(event) => { setCity(event.target.value); setVillage(""); }}>
          <option value="">{t("checkout.selectCity")}</option>
          {cities.map(({ value, label }) => <option key={value} value={value}>{label} — {effective(value, inherited)} {t("common.currencyEgp")}{prices.get(value)?.isActive ? ` · ${t("dashboard.shipping.pricing.currentOverride")}` : ""}</option>)}
        </FormSelect>
      </label>
      {city && editor(city, inherited)}
      {city && (villages.length ? (
        <label className="block font-medium">{t("checkout.district")} ({villages.length})
          <FormSelect className="mt-2 w-full" value={village} onChange={event => setVillage(event.target.value)}>
            <option value="">{t("checkout.selectDistrict")}</option>
            {villages.map(({ value, label }) => <option key={value} value={value}>{label} — {effective(value, cityCost)} {t("common.currencyEgp")}{prices.get(value)?.isActive ? ` · ${t("dashboard.shipping.pricing.currentOverride")}` : ""}</option>)}
          </FormSelect>
        </label>
      ) : <p>{t("dashboard.shipping.pricing.noVillages")}</p>)}
      {village && editor(village, cityCost)}
    </div>
  );
};

export default GovernorateLocations;
