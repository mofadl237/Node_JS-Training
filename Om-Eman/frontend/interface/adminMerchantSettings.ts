import type { IOnlinePaymentDestinationsPayload } from "./onlinePayment";

export type TMerchantSettingKey =
  | "ONLINE_PAYMENT_INCENTIVES"
  | "FREE_SHIPPING_THRESHOLD"
  | "PRODUCT_FREE_SHIPPING"
  | "ONLINE_PAYMENT_DESTINATIONS";

export type TMerchantSettingStatus = "MISSING" | "INVALID" | "DISABLED" | "OK";
export type TIncentiveType = "PERCENTAGE" | "FIXED_AMOUNT";
export type TIncentiveKind = "product" | "shipping";
export type TSelectorKind = "product" | "package" | "category" | "subcategory";

export interface IMerchantSelectors {
  productIds: string[];
  productPackageIds: string[];
  categoryIds: string[];
  subcategoryIds: string[];
  excludeProductIds: string[];
  excludeProductPackageIds: string[];
  excludeCategoryIds: string[];
  excludeSubcategoryIds: string[];
}

export interface IMerchantIncentivePayload extends IMerchantSelectors {
  enabled: boolean;
  type?: TIncentiveType;
  value?: string;
  minOrderSubtotal?: string;
  maxDiscountAmount?: string;
  startsAt?: string;
  endsAt?: string;
}

export interface IOnlinePaymentIncentivesPayload {
  product?: IMerchantIncentivePayload;
  shipping?: IMerchantIncentivePayload;
}

export interface IFreeShippingThresholdPayload {
  enabled: boolean;
  amount?: string;
}

export interface IProductFreeShippingPayload extends IMerchantSelectors {
  enabled: boolean;
}

export type TMerchantSettingPayload =
  | IOnlinePaymentIncentivesPayload
  | IFreeShippingThresholdPayload
  | IProductFreeShippingPayload
  | IOnlinePaymentDestinationsPayload;

export interface IMerchantSettingParts {
  product: TMerchantSettingStatus;
  shipping: TMerchantSettingStatus;
}

export interface IMerchantSettingState {
  key: TMerchantSettingKey;
  id: string | null;
  status: TMerchantSettingStatus;
  enforcement: "ENFORCED_IN_CHECKOUT";
  value: unknown;
  parts: IMerchantSettingParts | null;
  configVersion: string | null;
  updatedAt: string | null;
}

export interface IMerchantSettingWriteResult {
  setting: IMerchantSettingState;
  changed: boolean;
}

export interface IMerchantSettingPutRequest {
  key: TMerchantSettingKey;
  value: TMerchantSettingPayload;
  reason?: string;
}

export interface IMerchantSettingPutBody {
  value: TMerchantSettingPayload;
  reason?: string;
}
