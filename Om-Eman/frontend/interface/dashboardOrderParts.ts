import type { TPaymentStatus } from "./checkout";
import type {
  TInvoiceStatus,
  TOrderStatus,
  TPaymentMethod,
  TShipmentStatus,
} from "./dashboardOrder";

export interface IOrderAddress {
  id: string;
  recipientName: string;
  phone: string;
  governorate: string;
  city: string;
  district: string | null;
  street: string;
  building: string | null;
  floor: string | null;
  landmark: string | null;
  latitude: string | null;
  longitude: string | null;
}

export interface IOrderItem {
  id: string;
  productId: string | null;
  productPackageId: string | null;
  productNameArSnapshot: string;
  productNameEnSnapshot: string | null;
  packageNameArSnapshot: string | null;
  packageNameEnSnapshot: string | null;
  skuSnapshot: string;
  quantity: string;
  unitPrice: string;
  discountAmount: string;
  taxRateSnapshot?: string | null;
  taxAmount?: string;
  lineTotal: string;
  createdAt: string;
  updatedAt: string;
}

export interface IOrderPayment {
  id: string;
  method: TPaymentMethod;
  status: TPaymentStatus;
  amount: string;
  proofImageUrl: string | null;
  proofUploadedAt: string | null;
  confirmedAt: string | null;
  rejectionReason: string | null;
  transactionReference: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IPaymentRow extends IOrderPayment {
  orderId: string;
}

export interface IShipmentStatusHistoryEntry {
  id: string;
  fromStatus: TShipmentStatus | null;
  toStatus: TShipmentStatus;
  notes: string | null;
  createdAt: string;
}

export interface IShipmentView {
  id: string;
  shipmentNumber: string;
  carrierId: string;
  trackingNumber: string | null;
  status: TShipmentStatus;
  expectedCost: string | null;
  actualCost: string | null;
  codAmount: string | null;
  codCollected: string | null;
  codSettledAt: string | null;
  codSettlementReference: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  statusHistory: IShipmentStatusHistoryEntry[];
}

export interface IInvoiceLine {
  id: string;
  descriptionAr: string;
  descriptionEn: string | null;
  sku: string;
  quantity: string;
  unitPrice: string;
  discountAmount: string;
  taxRate?: string | null;
  taxAmount?: string;
  lineTotal: string;
}

export interface IInvoiceView {
  id: string;
  invoiceNumber: string;
  status: TInvoiceStatus;
  issuedAt: string;
  sellerName: string;
  approverName?: string | null;
  approverRole?: "OWNER" | "ADMIN" | "STAFF" | null;
  sellerTaxNumber?: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  subtotal: string;
  discountTotal: string;
  shippingTotal: string;
  taxTotal?: string;
  grandTotal: string;
  taxRateSnapshot?: string | null;
  notes: string | null;
  voidedAt: string | null;
  voidReason: string | null;
  pdfUrl: string | null;
  pdfGeneratedAt: string | null;
  createdAt: string;
  updatedAt: string;
  lines: IInvoiceLine[];
}

export interface IOrderStatusHistoryEntry {
  id: string;
  fromStatus: TOrderStatus | null;
  toStatus: TOrderStatus;
  notes: string | null;
  createdAt: string;
}
export interface IShippingCarrier {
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
