import "server-only";
import type {
  IOrderListRow,
  IOrderView,
  IPaymentRow,
  IShippingCarrier,
} from "@/interface";
import { buildAdminOrdersPath } from "@/lib/adminOrdersQuery";
import { buildAdminPaymentsPath } from "@/lib/adminPaymentsQuery";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { adminOrderIdSchema } from "@/validation/adminOrderCommon";
import {
  adminOrderListSchema,
  type TAdminOrderListQuery,
} from "@/validation/adminOrderList";
import { adminOrderViewSchema } from "@/validation/adminOrderView";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";
import {
  adminPaymentListSchema,
  type TAdminPaymentListQuery,
} from "@/validation/adminPayments";
import { adminShippingCarrierListSchema } from "@/validation/adminShippingCarrier";
import { adminPaymentSummarySchema, type TPaymentPeriod } from "@/validation/adminPaymentSummary";
import type { IAdminPaymentSummary } from "@/interface/onlinePayment";

const CARRIERS_PATH =
  "shipping-carriers?isActive=true&page=1&limit=100&sortBy=name&sortOrder=asc";

const invalidId = (): Promise<TAdminResult<never>> =>
  Promise.resolve({
    ok: false,
    status: 400,
    code: "VALIDATION_ERROR",
    unauthenticated: false,
  });

export const getAdminOrders = (
  query: TAdminOrderListQuery,
): Promise<TAdminResult<IOrderListRow[]>> =>
  adminFetch<IOrderListRow[]>(
    buildAdminOrdersPath(query),
    adminOrderListSchema,
    adminPaginationMetaSchema,
  );

export const getAdminOrder = (id: string): Promise<TAdminResult<IOrderView>> => {
  const parsed = adminOrderIdSchema.safeParse(id);
  if (!parsed.success) return invalidId();
  return adminFetch<IOrderView>(
    `admin-views/orders/${encodeURIComponent(parsed.data)}`,
    adminOrderViewSchema,
  );
};

export const getAdminPaymentSummary = (period: TPaymentPeriod): Promise<TAdminResult<IAdminPaymentSummary>> => {
  const params = new URLSearchParams({ receiptPage: String(period.receiptPage) });
  if (period.from) params.set("from", period.from);
  if (period.to) params.set("to", period.to);
  return adminFetch(`admin-views/payments/summary?${params}`, adminPaymentSummarySchema);
};

export const getAdminPayments = (
  query: TAdminPaymentListQuery,
): Promise<TAdminResult<IPaymentRow[]>> =>
  adminFetch<IPaymentRow[]>(
    buildAdminPaymentsPath(query),
    adminPaymentListSchema,
    adminPaginationMetaSchema,
  );

export const getAdminShippingCarriers = (): Promise<
  TAdminResult<IShippingCarrier[]>
> =>
  adminFetch<IShippingCarrier[]>(
    CARRIERS_PATH,
    adminShippingCarrierListSchema,
    adminPaginationMetaSchema,
  );
