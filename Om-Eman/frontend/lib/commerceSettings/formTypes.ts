import type { IMerchantSelectors, TIncentiveType } from "@/interface";

export interface IIncentiveFormValues extends IMerchantSelectors {
  enabled: boolean;
  type: "" | TIncentiveType;
  value: string;
  minOrderSubtotal: string;
  maxDiscountAmount: string;
  startsAt: string;
  endsAt: string;
}

export interface IThresholdFormValues {
  enabled: boolean;
  amount: string;
}

export interface IProductFreeShippingFormValues extends IMerchantSelectors {
  enabled: boolean;
}

export const EMPTY_SELECTORS: IMerchantSelectors = {
  productIds: [],
  productPackageIds: [],
  categoryIds: [],
  subcategoryIds: [],
  excludeProductIds: [],
  excludeProductPackageIds: [],
  excludeCategoryIds: [],
  excludeSubcategoryIds: [],
};
