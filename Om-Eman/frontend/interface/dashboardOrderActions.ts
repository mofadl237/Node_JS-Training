import type {
  TAdminOrderStatusBody,
} from "@/validation/adminOrderActions";
import type { TAdminPaymentRejectBody } from "@/validation/adminPayments";
import type {
  TAdminCodSettlementBody,
  TAdminShipmentCreateBody,
  TAdminShipmentStatusBody,
} from "@/validation/adminShipmentActions";
import type {
  TAdminInvoiceIssueBody,
  TAdminInvoiceVoidBody,
} from "@/validation/adminInvoiceActions";
import type { TEmployeeRole } from "./dashboard";
import type { TManualOrderStatus, TOrderStatus, TShipmentStatus } from "./dashboardOrder";

export interface IOrderStatusChangeRequest {
  id: string;
  body: TAdminOrderStatusBody;
}

export interface IPaymentConfirmRequest {
  id: string;
}

export interface IPaymentRejectRequest {
  id: string;
  body: TAdminPaymentRejectBody;
}

export interface IShipmentCreateRequest {
  body: TAdminShipmentCreateBody;
}

export interface IShipmentStatusRequest {
  id: string;
  body: TAdminShipmentStatusBody;
}

export interface ICodSettlementRequest {
  id: string;
  body: TAdminCodSettlementBody;
}

export interface IInvoiceIssueRequest {
  body: TAdminInvoiceIssueBody;
}

export interface IInvoiceVoidRequest {
  id: string;
  body: TAdminInvoiceVoidBody;
}

export type TOrderActionDisabledReason = "ACTIVE_SHIPMENT";

export interface IOrderActionContext {
  role: TEmployeeRole;
  allowedNextStatuses: readonly TOrderStatus[];
  hasShipments: boolean;
  activeShipmentStatus: TShipmentStatus | null;
}

export interface IOrderActionRule {
  status: TManualOrderStatus;
  isEnabled: boolean;
  disabledReason: TOrderActionDisabledReason | null;
}
