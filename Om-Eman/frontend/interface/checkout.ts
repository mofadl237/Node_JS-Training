import type { IOnlinePaymentInstructions, TOnlinePaymentChannel } from "./onlinePayment";

export type TCheckoutPaymentMethod = "COD" | "ONLINE_TRANSFER";

export type TPaymentStatus =
  | "PENDING"
  | "PROOF_UPLOADED"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELED";

export interface ICheckoutAddress {
  centerId?: string;
  villageId?: string;
  governorate: string;
  city: string;
  district?: string;
  street: string;
  building?: string;
  floor?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface ICheckoutItem {
  productPackageId: string;
  quantity: number;
}

export interface IGuestCheckoutPayload {
  marketingConsent?: boolean;
  phone: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  recipientName: string;
  address: ICheckoutAddress;
  items: ICheckoutItem[];
  couponCode?: string;
  customerNotes?: string;
  guestToken?: string;
  quoteId?: string;
  paymentMethod: TCheckoutPaymentMethod;
  onlinePaymentChannel?: TOnlinePaymentChannel;
  onlinePaymentMethodId?: string;
  proofImageUrl?: string;
  transactionReference?: string;
}

export interface ICheckoutQuoteAddress {
  centerId?: string;
  villageId?: string;
  governorate: string;
  city: string;
  district?: string;
}

export interface ICheckoutQuotePayload {
  address: ICheckoutQuoteAddress;
  items: ICheckoutItem[];
  couponCode?: string;
  paymentMethod: TCheckoutPaymentMethod;
  onlinePaymentMethodId?: string;
}

export interface IAppliedCheckoutIncentive {
  kind: "ONLINE_PRODUCT" | "ONLINE_SHIPPING" | "FREE_SHIPPING" | "COUPON";
  applied: boolean;
  reasonCode: string;
  discountType: string | null;
  configuredValue: string | null;
  appliedAmount: string;
}

export interface ICheckoutQuote {
  quoteId: string;
  quoteExpiresAt: string;
  currency: string;
  paymentMethod: TCheckoutPaymentMethod;
  paymentInstructions?: IOnlinePaymentInstructions;
  proofUploadSignature?: IUploadSignature;
  configVersion: string | null;
  subtotal: string;
  eligibleProductSubtotal: string;
  onlinePaymentProductDiscount: string;
  couponDiscount: string;
  shippingCouponDiscount?: string;
  shippingCouponSkipped?: boolean;
  discountTotal: string;
  originalShipping: string;
  onlinePaymentShippingDiscount: string;
  freeShippingDiscount: string;
  shippingDiscountTotal: string;
  effectiveShipping: string;
  freeShippingApplied: boolean;
  freeShippingReason: string | null;
  grandTotal: string;
  totalSavings: string;
  appliedIncentives: IAppliedCheckoutIncentive[];
}

export interface IOrderTotals {
  subtotal: string;
  discountTotal: string;
  shippingTotal: string;
  taxTotal?: string;
  grandTotal: string;
  currency: string;
}

export interface ICheckoutResult {
  orderId: string;
  orderNumber: string;
  trackingToken: string;
  paymentMethod: TCheckoutPaymentMethod;
  paymentId: string;
  paymentInstructions?: IOnlinePaymentInstructions;
  paymentStatus?: "PROOF_UPLOADED" | "PENDING";
  totals: IOrderTotals;
}

export interface ICheckoutCartLine {
  package: { id: string } | null;
  quantity: string;
}

export interface IShippingAreaCity {
  city: string | null;
  cost: string;
  etaMinDays: number | null;
  etaMaxDays: number | null;
}

export interface IShippingArea {
  governorate: string;
  cities: IShippingAreaCity[];
}

export interface IShippingQuoteQuery {
  district?: string;
  governorate: string;
  city: string;
}

export interface IShippingQuote {
  cost: string;
  etaMinDays: number | null;
  etaMaxDays: number | null;
}

export interface ICouponPreviewPayload {
  address?: ICheckoutQuoteAddress;
  paymentMethod?: TCheckoutPaymentMethod;
  couponCode: string;
  items: ICheckoutItem[];
}

export interface ICouponPreview {
  shippingDiscount?: string;
  effectiveShipping?: string;
  shippingCouponSkipped?: boolean;
  valid: boolean;
  couponCode: string;
  discountType: string;
  discount: string;
  subtotal: string;
  discountedSubtotal: string;
}

export interface IProofSignPayload {
  orderId: string;
  trackingToken: string;
}

export interface IUploadSignature {
  publicId?: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
  uploadUrl: string;
}

export interface IPaymentProofPayload {
  orderId: string;
  trackingToken: string;
  method: "ONLINE_TRANSFER";
  amount: number;
  proofImageUrl: string;
  transactionReference?: string;
}

export interface IPaymentProofResult {
  paymentId: string;
  paymentStatus: TPaymentStatus;
}

export interface IOrderReceipt extends ICheckoutResult {
  storedAt: string;
}
