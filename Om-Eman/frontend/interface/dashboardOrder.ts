import type { TPaymentStatus } from "./checkout";
import type {
  IInvoiceView,
  IOrderAddress,
  IOrderItem,
  IOrderPayment,
  IOrderStatusHistoryEntry,
  IShipmentView,
} from "./dashboardOrderParts";
import type { IOrderIncentiveSnapshot } from "./dashboardOrderIncentive";

export type TOrderStatus =
  | "RECEIVED"
  | "CONFIRMED"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELED"
  | "FAILED_DELIVERY";

export type TManualOrderStatus = Exclude<TOrderStatus, "RECEIVED" | "SHIPPED">;

export type TPaymentMethod = "ONLINE_TRANSFER" | "COD";

export type TShipmentStatus =
  | "PENDING"
  | "PREPARING"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "CANCELED";

export type TInvoiceStatus = "ISSUED" | "VOID";

export interface IOrderCustomer {
  id: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  email: string | null;
  isGuest: boolean;
}

export interface IOrderSummary {
  branchMode?: "pickup" | "delivery" | null;
  id: string;
  orderNumber: string;
  status: TOrderStatus;
  paymentStatus: TPaymentStatus;
  placedAt: string;
  confirmedAt: string | null;
  preparedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  canceledAt: string | null;
  cancelReason: string | null;
  subtotal: string;
  discountTotal: string;
  shippingTotal: string;
  taxTotal?: string;
  grandTotal: string;
  originalShippingTotal: string;
  couponDiscount: string;
  shippingCouponDiscount?: string;
  onlinePaymentProductDiscount: string;
  onlinePaymentShippingDiscount: string;
  freeShippingDiscount: string;
  taxableSubtotal?: string;
  totalSavings: string;
  pricingConfigVersion: string | null;
  pricingSnapshotAt: string | null;
  incentiveSnapshot: IOrderIncentiveSnapshot | null;
  customerNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IOrderView {
  gift?: { url: string; qr: string };
  order: IOrderSummary;
  customer: IOrderCustomer;
  items: IOrderItem[];
  address: IOrderAddress | null;
  payments: IOrderPayment[];
  shipments: IShipmentView[];
  invoice: IInvoiceView | null;
  statusHistory: IOrderStatusHistoryEntry[];
  allowedNextStatuses: TOrderStatus[];
}

export interface IOrderListRow {
  branchMode?: "pickup" | "delivery" | null;
  id: string;
  orderNumber: string;
  status: TOrderStatus;
  paymentStatus: TPaymentStatus;
  placedAt: string;
  grandTotal: string;
  customer: Pick<IOrderCustomer, "firstName" | "lastName" | "phone" | "isGuest">;
  paymentMethod: TPaymentMethod | null;
  itemsCount: number;
  items?: TOrderContactItem[];
  activeShipmentStatus: TShipmentStatus | null;
}

export type TOrderContactItem = Pick<IOrderItem,
  "productNameArSnapshot" | "productNameEnSnapshot" | "packageNameArSnapshot" | "packageNameEnSnapshot" | "quantity">;
