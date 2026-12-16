export interface IShippingBasePriceResponse {
  countryCode: string;
  baseCost: string;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  isActive: boolean;
  notes: string | null;
  datasetKey: string;
}

export interface IGovernoratePriceResponse {
  locationId: string;
  nameAr: string;
  nameEn: string;
  baseCost: string;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  isActive: boolean;
}

export interface IGovernorateOptionResponse {
  id: string;
  nameAr: string;
  nameEn: string;
}

export interface IShippingPricingStateResponse {
  configured: boolean;
  base: IShippingBasePriceResponse | null;
  overrides: IGovernoratePriceResponse[];
  governorates: IGovernorateOptionResponse[];
}

export interface IShippingPricingActor {
  employeeId: string;
  ipAddress: string | null;
  userAgent: string | null;
}
