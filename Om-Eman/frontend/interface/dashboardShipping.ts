export interface IShippingCarrierRow {
  id: string;
  name: string;
  code: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  supportsApi: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IShippingTariffRow {
  id: string;
  carrierId: string;
  governorate: string;
  city: string | null;
  baseCost: string;
  etaMinDays: number;
  etaMaxDays: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IShippingOverview {
  carriers: IShippingCarrierRow[];
  tariffs: IShippingTariffRow[];
}

export interface IShippingCarrierCreatePayload {
  name: string;
  code: string;
  isActive: boolean;
}

export interface IShippingTariffCreatePayload {
  carrierId: string;
  governorate: string;
  city: string | null;
  baseCost: string;
  etaMinDays: number;
  etaMaxDays: number;
  isActive: boolean;
}

export type IShippingTariffUpdatePayload = IShippingTariffCreatePayload;

export interface IUpdateShippingTariffRequest {
  id: string;
  body: IShippingTariffUpdatePayload;
}

export interface IDeleteShippingTariffRequest {
  id: string;
}
