"use client";

import { useCallback, useMemo, useState } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import type { IEgyptLocation } from "@/interface";
import {
  EMPTY_EGYPT_ADDRESS_SELECTION,
  resolveEgyptAddressSelection,
  toEgyptAddressFormValues,
} from "@/lib/egyptAddressForm";
import type { TCheckoutForm } from "@/validation/checkout";

interface IProps {
  form: UseFormReturn<TCheckoutForm>;
  locations: readonly IEgyptLocation[];
}

const cleanCustomValue = (value: string): string => value.trim().slice(0, 60);

export const useEgyptAddressSelection = ({ form, locations }: IProps) => {
  const governorate = useWatch({ control: form.control, name: "address.governorate" }) ?? "";
  const city = useWatch({ control: form.control, name: "address.city" }) ?? "";
  const district = useWatch({ control: form.control, name: "address.district" }) ?? "";
  const [selectedDistrictId, setSelectedDistrictId] = useState("");

  const selection = useMemo(
    () => resolveEgyptAddressSelection(locations, { governorate, city, district }, selectedDistrictId),
    [city, district, governorate, locations, selectedDistrictId],
  );

  const handleGovernorateChange = useCallback(
    (id: string) => {
      if (id === selection.governorateId) return;
      setSelectedDistrictId("");
      const values = toEgyptAddressFormValues(locations, {
        ...EMPTY_EGYPT_ADDRESS_SELECTION,
        governorateId: id,
      });
      form.setValue("address.governorate", values.governorate, {
        shouldDirty: true,
        shouldValidate: true,
      });
      form.setValue("address.city", "", { shouldDirty: true });
      form.setValue("address.district", "", { shouldDirty: true });
      form.clearErrors(["address.city", "address.district"]);
    },
    [form, locations, selection.governorateId],
  );

  const handleDistrictChange = useCallback(
    (id: string, customValue?: string) => {
      if (id ? id === selection.districtId : customValue === city) return;
      setSelectedDistrictId(id);
      if (customValue) {
        form.setValue("address.city", cleanCustomValue(customValue), {
          shouldDirty: true,
          shouldValidate: true,
        });
      } else {
        const values = toEgyptAddressFormValues(locations, {
          ...EMPTY_EGYPT_ADDRESS_SELECTION,
          governorateId: selection.governorateId,
          districtId: id,
        });
        form.setValue("address.city", values.city, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      form.setValue("address.district", "", { shouldDirty: true });
      form.clearErrors("address.district");
    },
    [city, form, locations, selection.districtId, selection.governorateId],
  );

  const handleShiyakhaChange = useCallback(
    (id: string, customValue?: string) => {
      const value = customValue
        ? cleanCustomValue(customValue)
        : toEgyptAddressFormValues(locations, {
            ...EMPTY_EGYPT_ADDRESS_SELECTION,
            governorateId: selection.governorateId,
            districtId: selection.districtId,
            shiyakhaId: id,
          }).district;
      form.setValue("address.district", value, {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [form, locations, selection.districtId, selection.governorateId],
  );

  return {
    selection,
    values: { governorate, city, district },
    handleGovernorateChange,
    handleDistrictChange,
    handleShiyakhaChange,
  };
};
