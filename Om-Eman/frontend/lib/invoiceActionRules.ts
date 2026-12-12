import type { IOrderSummary, TEmployeeRole, TInvoiceStatus, TOrderStatus } from "@/interface";
import { canManageInvoices } from "./dashboardRoles";

const INVOICEABLE_STATUSES: readonly TOrderStatus[] = ["CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"];

export const canIssueInvoice = (
  role: TEmployeeRole,
  order: Pick<IOrderSummary, "status" | "paymentStatus">,
  invoiceStatus: TInvoiceStatus | null,
): boolean => canManageInvoices(role) && INVOICEABLE_STATUSES.includes(order.status) &&
  order.paymentStatus === "CONFIRMED" && invoiceStatus !== "ISSUED";

export const canVoidInvoice = (role: TEmployeeRole, invoiceStatus: TInvoiceStatus | null): boolean =>
  canManageInvoices(role) && invoiceStatus === "ISSUED";
