import type {
  TOrderStatus,
  TPaymentMethod,
  TPaymentStatus,
  TShipmentStatus,
} from "@/interface";

export interface IOrderListLabels {
  columns: {
    orderNumber: string;
    customer: string;
    placedAt: string;
    status: string;
    payment: string;
    items: string;
    total: string;
    shipment: string;
    actions: string;
  };
  status: Record<TOrderStatus, string>;
  paymentStatus: Record<TPaymentStatus, string>;
  paymentMethod: Record<TPaymentMethod, string>;
  shipmentStatus: Record<TShipmentStatus, string>;
  guest: string;
  noName: string;
  noPayment: string;
  noShipment: string;
  view: string;
  currency: string;
}
