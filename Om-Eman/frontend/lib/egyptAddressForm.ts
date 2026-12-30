import type { IEgyptLocation, IEgyptAddressSelection } from "@/interface";
import {
  findEgyptLocationByName,
  getEgyptLocation,
} from "@/lib/egyptAddresses";

export interface IEgyptAddressFormValues {
  governorate: string;
  city: string;
  district: string;
}

export const EMPTY_EGYPT_ADDRESS_SELECTION: IEgyptAddressSelection = {
  governorateId: "",
  districtId: "",
  shiyakhaId: "",
};

export const resolveEgyptAddressSelection = (
  locations: readonly IEgyptLocation[],
  values: IEgyptAddressFormValues,
  selectedDistrictId?: string,
  selectedVillageId?: string,
): IEgyptAddressSelection => {
  const governorate = findEgyptLocationByName(locations, values.governorate, "governorate");
  if (!governorate) return EMPTY_EGYPT_ADDRESS_SELECTION;

  const selected = selectedDistrictId ? getEgyptLocation(locations, selectedDistrictId) : undefined;
  const district = selected?.parentId === governorate.id && selected.nameEn === values.city
    ? selected
    : findEgyptLocationByName(locations, values.city, "district", governorate.id);
  if (!district) {
    return { governorateId: governorate.id, districtId: "", shiyakhaId: "" };
  }

  const village = selectedVillageId ? getEgyptLocation(locations, selectedVillageId) : undefined;
  const shiyakha = village?.parentId === district.id && village.nameAr === values.district ? village : findEgyptLocationByName(
    locations,
    values.district,
    "shiyakha",
    district.id,
  );

  return {
    governorateId: governorate.id,
    districtId: district.id,
    shiyakhaId: shiyakha?.id ?? "",
  };
};

export const toEgyptAddressFormValues = (
  locations: readonly IEgyptLocation[],
  selection: IEgyptAddressSelection,
): IEgyptAddressFormValues => {
  const governorate = getEgyptLocation(locations, selection.governorateId);
  const district = getEgyptLocation(locations, selection.districtId);
  const shiyakha = getEgyptLocation(locations, selection.shiyakhaId);

  return {
    governorate: governorate?.nameEn ?? "",
    city: district?.nameEn ?? "",
    district: shiyakha?.nameAr ?? "",
  };
};
