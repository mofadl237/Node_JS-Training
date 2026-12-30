"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import CheckoutField from "@/components/ECommerce/Checkout/CheckoutField";
import SearchableCheckoutSelect from "@/components/ECommerce/Checkout/SearchableCheckoutSelect";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useEgyptAddressSelection } from "@/hooks/useEgyptAddressSelection";
import type { TLocale } from "@/lib/locale";
import { getEgyptAddressOptions } from "@/lib/egyptAddresses";
import { resolveCheckoutFieldErrorKey } from "@/lib/checkoutFieldError";
import { useGetEgyptLocationsQuery } from "@/store/egyptLocationsApi";
import type { TCheckoutForm } from "@/validation/checkout";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
}

const EgyptAddressSelector = ({ form }: IProps) => {
  const t = useTranslations();
  const requestedLocale = useLocale();
  const locale: TLocale = requestedLocale === "en" ? "en" : "ar";
  const { data, isLoading, isError, refetch } = useGetEgyptLocationsQuery();
  const locations = useMemo(() => data?.locations ?? [], [data]);
  const {
    selection,
    values,
    handleGovernorateChange,
    handleDistrictChange,
    handleShiyakhaChange,
  } = useEgyptAddressSelection({ form, locations });
  const { errors } = form.formState;

  const governorates = useMemo(
    () => getEgyptAddressOptions(locations, null, "governorate", locale),
    [locale, locations],
  );
  const districts = useMemo(
    () =>
      selection.governorateId
        ? getEgyptAddressOptions(locations, selection.governorateId, "district", locale)
        : [],
    [locations, locale, selection.governorateId],
  );
  const shiyakhas = useMemo(
    () =>
      selection.districtId
        ? getEgyptAddressOptions(locations, selection.districtId, "shiyakha", locale)
        : [],
    [locations, locale, selection.districtId],
  );

  const errorKey = (field: string, hasError: boolean) =>
    hasError ? resolveCheckoutFieldErrorKey(field) : undefined;
  const describedBy = (id: string, hasHint: boolean, hasError: boolean) =>
    [hasHint ? `${id}-hint` : null, hasError ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;
  const customLabel = (value: string) => t("checkout.useEnteredValue", { value });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2" role="status" aria-label={t("checkout.locationsLoading")}>
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
        <Skeleton className="h-11 sm:col-span-2" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div role="alert" className="rounded-sm border border-danger/30 bg-danger/5 p-4 text-sm text-ink sm:col-span-2">
        <p>{t("checkout.locationsUnavailable")}</p>
        <Button type="button" variant="soft" size="sm" className="mt-3" onClick={() => void refetch()}>
          {t("checkout.retryLocations")}
        </Button>
      </div>
    );
  }

  return (
    <>
      <CheckoutField
        label={t("checkout.governorate")}
        htmlFor="checkout-governorate"
        errorKey={errorKey("address.governorate", Boolean(errors.address?.governorate))}
      >
        <SearchableCheckoutSelect
          id="checkout-governorate"
          nextFieldId="checkout-city"
          options={governorates}
          value={selection.governorateId}
          fallbackValue={values.governorate}
          placeholder={t("checkout.selectGovernorate")}
          searchPlaceholder={t("checkout.searchGovernorate")}
          emptyLabel={t("checkout.noLocationResults")}
          customLabel={customLabel}
          hasError={Boolean(errors.address?.governorate)}
          describedBy={describedBy("checkout-governorate", false, Boolean(errors.address?.governorate))}
          onChange={handleGovernorateChange}
        />
      </CheckoutField>

      <CheckoutField
        label={t("checkout.city")}
        htmlFor="checkout-city"
        hint={t("checkout.customLocationHint")}
        errorKey={errorKey("address.city", Boolean(errors.address?.city))}
      >
        <SearchableCheckoutSelect
          key={selection.governorateId || "empty"}
          id="checkout-city"
          nextFieldId="checkout-district"
          options={districts}
          value={selection.districtId}
          fallbackValue={values.city}
          placeholder={t("checkout.selectCity")}
          searchPlaceholder={t("checkout.searchCity")}
          emptyLabel={t("checkout.noLocationResults")}
          customLabel={customLabel}
          disabled={!selection.governorateId}
          hasError={Boolean(errors.address?.city)}
          describedBy={describedBy("checkout-city", true, Boolean(errors.address?.city))}
          onChange={handleDistrictChange}
          onCustomValue={(value) => void handleDistrictChange("", value)}
        />
      </CheckoutField>

      <CheckoutField
        label={t("checkout.district")}
        htmlFor="checkout-district"
        className="sm:col-span-2"
        errorKey={errorKey("address.district", Boolean(errors.address?.district))}
      >
        <SearchableCheckoutSelect
          key={selection.districtId || values.city}
          id="checkout-district"
          nextFieldId="checkout-street"
          options={shiyakhas}
          value={selection.shiyakhaId}
          fallbackValue={values.district}
          placeholder={t("checkout.selectDistrict")}
          searchPlaceholder={t("checkout.searchDistrict")}
          emptyLabel={t("checkout.customLocationHint")}
          customLabel={customLabel}
          disabled={!values.city}
          hasError={Boolean(errors.address?.district)}
          describedBy={describedBy("checkout-district", false, Boolean(errors.address?.district))}
          onChange={handleShiyakhaChange}
          onCustomValue={(value) => void handleShiyakhaChange("", value)}
        />
      </CheckoutField>
    </>
  );
};

export default EgyptAddressSelector;
