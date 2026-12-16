"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormSelect } from "@/components/Dashboard/Products/Form/FormSelect";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { getEgyptAddressOptions } from "@/lib/egyptAddresses";
import { useGetEgyptLocationsQuery } from "@/store/egyptLocationsApi";

interface IProps {
  governorateId: string;
}

const GovernorateLocations = ({ governorateId }: IProps) => {
  const t = useTranslations();
  const locale = useLocale() === "ar" ? "ar" : "en";
  const [city, setCity] = useState("");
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

  return (
    <div className="mt-4 space-y-3 rounded-md bg-surface-2 p-4 text-sm">
      <label className="block font-medium">
        {t("dashboard.shipping.pricing.coveredAreas")} ({cities.length})
        <FormSelect className="mt-2 w-full" value={city} onChange={(event) => setCity(event.target.value)}>
          <option value="">{t("checkout.selectCity")}</option>
          {cities.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </FormSelect>
      </label>
      {city && (villages.length ? (
        <ul className="flex max-h-52 flex-wrap gap-2 overflow-y-auto">
          {villages.map(({ value, label }) => (
            <li key={value} className="rounded-md bg-surface px-3 py-1.5">{label}</li>
          ))}
        </ul>
      ) : <p>{t("dashboard.shipping.pricing.noVillages")}</p>)}
    </div>
  );
};

export default GovernorateLocations;
