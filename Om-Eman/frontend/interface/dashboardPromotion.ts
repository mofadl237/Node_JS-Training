export type TPromotionType =
  | "PRODUCT_DISCOUNT"
  | "CATEGORY_DISCOUNT"
  | "STOREWIDE_DISCOUNT"
  | "COUPON"
  | "FREE_SHIPPING";

export type TDiscountType = "FIXED" | "PERCENTAGE";
export type TShippingCouponMode = "AMOUNT_OFF" | "SET_PRICE" | "PERCENT_OFF";

export interface IPromotionRow {
  shippingMode?: TShippingCouponMode | null;
  id: string;
  name: string;
  description: string | null;
  promotionType: TPromotionType;
  discountType: TDiscountType;
  value: string;
  maxDiscountAmount: string | null;
  minOrderValue: string | null;
  startsAt: string;
  endsAt: string | null;
  usageLimitTotal: number | null;
  usageLimitPerCustomer: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ICouponRow {
  id: string;
  promotionId: string;
  code: string;
  customerId: string | null;
  usageLimit: number | null;
  perCustomerLimit: number | null;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IPromotionsOverview {
  promotions: IPromotionRow[];
  coupons: ICouponRow[];
}

export interface IPromotionListArgs {
  q?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ICouponListArgs {
  q?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface IPromotionCreatePayload {
  shippingMode?: TShippingCouponMode | null;
  name: string;
  description?: string | null;
  promotionType: TPromotionType;
  discountType: TDiscountType;
  value: string;
  maxDiscountAmount?: string | null;
  minOrderValue?: string | null;
  startsAt: string;
  endsAt?: string | null;
  usageLimitTotal?: number | null;
  usageLimitPerCustomer?: number | null;
  isActive?: boolean;
}

export type IPromotionUpdatePayload = Partial<IPromotionCreatePayload>;

export interface ICouponCreatePayload {
  promotionId: string;
  code: string;
  usageLimit?: number | null;
  perCustomerLimit?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  isActive?: boolean;
}

export type ICouponUpdatePayload = Partial<ICouponCreatePayload>;

export interface ICreatePromotionRequest {
  body: IPromotionCreatePayload;
}

export interface IUpdatePromotionRequest {
  id: string;
  body: IPromotionUpdatePayload;
}

export interface IDeletePromotionRequest {
  id: string;
}

export interface ICreateCouponRequest {
  body: ICouponCreatePayload;
}

export interface IUpdateCouponRequest {
  id: string;
  body: ICouponUpdatePayload;
}

export interface IDeleteCouponRequest {
  id: string;
}
