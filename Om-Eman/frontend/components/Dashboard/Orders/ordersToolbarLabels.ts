import type { TOrderStatus, TPaymentStatus } from "@/interface";

export interface IOrdersToolbarLabels {
  searchLabel: string;
  searchPlaceholder: string;
  search: string;
  paymentLabel: string;
  allPayments: string;
  fromLabel: string;
  toLabel: string;
  reset: string;
  allStatuses: string;
  status: Record<TOrderStatus, string>;
  paymentStatus: Record<TPaymentStatus, string>;
}
