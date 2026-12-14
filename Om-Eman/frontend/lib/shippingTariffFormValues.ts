import type {
  IShippingCarrierCreatePayload,
  IShippingTariffCreatePayload,
  IShippingTariffRow,
  IShippingTariffUpdatePayload,
} from "@/interface";
import type {
  TShippingCarrierForm,
  TShippingTariffForm,
} from "@/validation/adminShippingTariffForm";
import { normalizeArabicDigits, normalizeDecimalInput } from "./normalizeDigits";

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

export const EMPTY_CARRIER_FORM: TShippingCarrierForm = {
  name: "",
  code: "",
  isActive: true,
};

export const EMPTY_TARIFF_FORM: TShippingTariffForm = {
  carrierId: "",
  governorate: "",
  city: "",
  baseCost: "",
  etaMinDays: 1,
  etaMaxDays: 3,
  isActive: true,
};

export const tariffToFormValues = (
  row: IShippingTariffRow,
): TShippingTariffForm => ({
  carrierId: row.carrierId,
  governorate: row.governorate,
  city: row.city ?? "",
  baseCost: row.baseCost,
  etaMinDays: row.etaMinDays,
  etaMaxDays: row.etaMaxDays,
  isActive: row.isActive,
});

const eta = (value: unknown): number => {
  const normalized = normalizeArabicDigits(text(value));
  const parsed = Number.parseInt(normalized, 10);
  return Number.isInteger(parsed) ? parsed : 0;
};

export const buildCarrierCreateBody = (
  values: TShippingCarrierForm,
): IShippingCarrierCreatePayload => ({
  name: text(values.name),
  code: text(values.code).toUpperCase(),
  isActive: values.isActive,
});

export const buildTariffCreateBody = (
  values: TShippingTariffForm,
): IShippingTariffCreatePayload => ({
  carrierId: text(values.carrierId),
  governorate: text(values.governorate),
  city: text(values.city) || null,
  baseCost: normalizeDecimalInput(values.baseCost),
  etaMinDays: eta(values.etaMinDays),
  etaMaxDays: eta(values.etaMaxDays),
  isActive: values.isActive,
});

export const buildTariffUpdateBody = (
  values: TShippingTariffForm,
): IShippingTariffUpdatePayload => buildTariffCreateBody(values);
