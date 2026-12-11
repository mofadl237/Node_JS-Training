import type { TIncentiveKind } from "@/interface";
import { INCLUDE_SELECTOR_FIELDS, SELECTOR_FIELDS } from "@/validation/adminMerchantSettingsFields";
import type {
  IIncentiveFormValues,
  IProductFreeShippingFormValues,
  IThresholdFormValues,
} from "./formTypes";
import { buildIncentivePart, buildProductFreeShippingPayload, buildThresholdPayload } from "./buildPayloads";
import { describeIncentive, type IPreviewLine } from "./preview";

// null = the form is not valid yet, so there is nothing truthful to describe.
export const incentivePreview = (
  kind: TIncentiveKind,
  values: IIncentiveFormValues,
  format: (iso: string) => string,
): IPreviewLine[] | null => {
  const built = buildIncentivePart(values);
  return built.ok ? describeIncentive(kind, built.payload, format) : null;
};

export const thresholdPreview = (values: IThresholdFormValues): IPreviewLine[] | null => {
  const built = buildThresholdPayload(values);
  if (!built.ok) return null;
  if (!built.payload.enabled) return [{ key: "thresholdDisabled", values: {} }];
  return [{ key: "thresholdLine", values: { amount: Number(built.payload.amount ?? 0) } }];
};

export const productFreeShippingPreview = (
  values: IProductFreeShippingFormValues,
): IPreviewLine[] | null => {
  const built = buildProductFreeShippingPayload(values);
  if (!built.ok) return null;
  if (!built.payload.enabled) return [{ key: "productFreeDisabled", values: {} }];
  const included = INCLUDE_SELECTOR_FIELDS.reduce((sum, field) => sum + built.payload[field].length, 0);
  const total = SELECTOR_FIELDS.reduce((sum, field) => sum + built.payload[field].length, 0);
  return [
    { key: "productFreeLine", values: { count: included } },
    ...(total > included ? [{ key: "productFreeExcluded", values: { count: total - included } }] : []),
  ];
};
