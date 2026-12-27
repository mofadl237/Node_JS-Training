import type { TPaymentMethod } from "./dashboardOrder";
import type { TOnlinePaymentChannel } from "./onlinePayment";

export type TOrderIncentiveType = "PERCENTAGE" | "FIXED_AMOUNT";

export type TIncentiveReasonCode =
  | "APPLIED"
  | "PAYMENT_METHOD_COD"
  | "MISSING_CONFIG"
  | "INVALID_CONFIG"
  | "DISABLED"
  | "NOT_STARTED"
  | "EXPIRED"
  | "MIN_ORDER"
  | "NO_ELIGIBLE_ITEMS"
  | "NOT_ALL_ITEMS_ELIGIBLE"
  | "FREE_SHIPPING_WINS"
  | "SHIPPING_COUPON_WINS";

export type TCouponReasonCode = "APPLIED" | "NONE";

export type TFreeShippingReason = "THRESHOLD" | "PRODUCT_ALL_ELIGIBLE";

export interface IOnlineIncentiveApplication {
  kind: "ONLINE_PRODUCT" | "ONLINE_SHIPPING";
  applied: boolean;
  reasonCode: TIncentiveReasonCode;
  discountType: TOrderIncentiveType | null;
  configuredValue: string | null;
  appliedAmount: string;
  eligibleSubtotal: string | null;
}

export interface ICouponIncentiveApplication {
  shippingMode?: "AMOUNT_OFF" | "SET_PRICE" | "PERCENT_OFF" | null;
  applied: boolean;
  reasonCode: TCouponReasonCode;
  discountType: TOrderIncentiveType | null;
  configuredValue: string | null;
  appliedAmount: string;
  eligibilitySubtotal: string | null;
  discountBase: string | null;
}

export interface IOrderIncentiveSnapshot {
  paymentMethod: TPaymentMethod;
  onlinePaymentChannel?: TOnlinePaymentChannel;
  onlinePaymentMethodLabel?: string;
  calculatedAt: string;
  subtotal: string;
  eligibleProductSubtotal: string;
  onlinePaymentProductDiscount: string;
  couponDiscount: string;
  onlinePaymentShippingDiscount: string;
  freeShippingApplied: boolean;
  freeShippingReason: TFreeShippingReason | null;
  freeShippingDiscount: string;
  onlineProduct: IOnlineIncentiveApplication;
  onlineShipping: IOnlineIncentiveApplication;
  coupon: ICouponIncentiveApplication;
}
