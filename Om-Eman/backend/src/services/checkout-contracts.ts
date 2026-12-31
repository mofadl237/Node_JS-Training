import type { ICheckoutItemInput } from "./checkout-items.service.js";
import type { IOnlinePaymentChannel, IOnlinePaymentInstructions } from "../config/online-payment.js";
import type { IUploadSignature } from "../modules/uploads/validation.js";
import type {
  IAddressSnapshotInput,
  IOrderTotals,
} from "./checkout-totals.service.js";

// The contract types shared by the guest-checkout service, the checkout
// controller, and the customer-claim checkout. Kept in one file so the
// orchestration service stays under the 200-line limit.

export type IGuestAddressInput = IAddressSnapshotInput;

export type TCheckoutPaymentMethod = "COD" | "ONLINE_TRANSFER";

export interface ICheckoutQuoteAddressInput {
  centerId?: string | undefined;
  villageId?: string | undefined;
  governorate: string;
  city: string;
  district?: string;
}

export interface ICheckoutQuoteInput {
  address: ICheckoutQuoteAddressInput;
  items: ICheckoutItemInput[];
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

export interface ICheckoutQuoteResult {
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
  shippingCouponDiscount: string;
  shippingCouponSkipped: boolean;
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

export interface IGuestCheckoutInput {
  marketingConsent?: boolean;
  phone: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  recipientName: string;
  address: IGuestAddressInput;
  items: ICheckoutItemInput[];
  couponCode?: string;
  customerNotes?: string;
  // Signed quote returned by the public quote endpoint. Optional so older
  // clients can still check out; when supplied it is strictly revalidated.
  quoteId?: string;
  // COD creates a pending payment. Online transfers require the uploaded
  // proof at checkout and start in PROOF_UPLOADED, pending employee review.
  paymentMethod: TCheckoutPaymentMethod;
  // Guest cart token; when provided the checked-out cart is marked CHECKED_OUT.
  onlinePaymentChannel?: IOnlinePaymentChannel;
  onlinePaymentMethodId?: string;
  proofImageUrl?: string;
  transactionReference?: string;
  guestToken?: string;
  clientIp?: string;
  clientUserAgent?: string;
}

export interface IGuestCheckoutResult {
  orderId: string;
  orderNumber: string;
  trackingToken: string;
  paymentMethod: TCheckoutPaymentMethod;
  paymentId: string;
  paymentInstructions?: IOnlinePaymentInstructions;
  paymentStatus?: "PROOF_UPLOADED" | "PENDING";
  totals: IOrderTotals;
}
