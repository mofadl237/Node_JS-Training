export type TEgyptLocationType = "governorate" | "district" | "shiyakha";

export interface IEgyptLocation {
  id: string;
  parentId: string | null;
  type: TEgyptLocationType;
  nameAr: string;
  nameEn: string;
  slug: string | null;
}

export interface IEgyptAddressSource {
  name: string;
  url: string;
  license: string;
  licenseUrl: string;
  updatedAt: string;
}

export interface IEgyptAddressCounts {
  governorate: number;
  district: number;
  shiyakha: number;
}

export interface IEgyptLocationDatasetMeta {
  key: string;
  name: string;
  source: IEgyptAddressSource;
  counts: IEgyptAddressCounts;
}

export interface IEgyptLocationsPayload {
  dataset: IEgyptLocationDatasetMeta;
  locations: IEgyptLocation[];
}

export interface IEgyptAddressSelection {
  governorateId: string;
  districtId: string;
  shiyakhaId: string;
}

export interface IEgyptAddressOption {
  value: string;
  label: string;
  searchNames: readonly string[];
}
