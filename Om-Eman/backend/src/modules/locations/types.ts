export type TLocationType = "governorate" | "district" | "shiyakha";

export interface ILocationDatasetSourceResponse {
  name: string;
  url: string;
  license: string;
  licenseUrl: string;
  updatedAt: string;
}

export interface ILocationDatasetCountsResponse {
  governorate: number;
  district: number;
  shiyakha: number;
}

export interface ILocationResponse {
  id: string;
  parentId: string | null;
  type: TLocationType;
  nameAr: string;
  nameEn: string;
  slug: string | null;
}

export interface ILocationDatasetResponse {
  key: string;
  name: string;
  source: ILocationDatasetSourceResponse;
  counts: ILocationDatasetCountsResponse;
}

export interface ILocationDatasetPayload {
  dataset: ILocationDatasetResponse;
  locations: ILocationResponse[];
}
