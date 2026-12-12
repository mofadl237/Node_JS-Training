import {
  PAYMENT_METHOD_VALUES,
  PAYMENT_STATUS_VALUES,
} from "@/validation/adminOrderCommon";
import {
  adminPaymentListQuerySchema,
  type TAdminPaymentListQuery,
} from "@/validation/adminPayments";

export type TAdminPaymentsSearchParam = string | string[] | undefined;
export type TAdminPaymentsSearchParams = Readonly<
  Record<string, TAdminPaymentsSearchParam>
>;

const first = (value: TAdminPaymentsSearchParam): string | undefined =>
  Array.isArray(value) ? value[0] : value;

const pickEnum = <T extends string>(
  values: readonly T[],
  value: string | undefined,
): T | undefined => {
  const trimmed = value?.trim();
  return values.find((candidate) => candidate === trimmed);
};

const pageFrom = (value: string | undefined): number => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

export const normalizeAdminPaymentsQuery = (
  params: TAdminPaymentsSearchParams,
): TAdminPaymentListQuery => {
  const q = first(params.q)?.trim();
  const parsed = adminPaymentListQuerySchema.safeParse({
    q: q ? q.slice(0, 200) : undefined,
    status: pickEnum(PAYMENT_STATUS_VALUES, first(params.status)),
    method: pickEnum(PAYMENT_METHOD_VALUES, first(params.method)),
    orderId: first(params.orderId)?.trim() || undefined,
    page: pageFrom(first(params.page)),
    limit: 20,
  });
  return parsed.success ? parsed.data : adminPaymentListQuerySchema.parse({});
};

export const normalizeAdminPaymentQueueQuery = (
  { page }: TAdminPaymentsSearchParams,
): TAdminPaymentListQuery => ({
  ...normalizeAdminPaymentsQuery({ page }),
  status: "PROOF_UPLOADED",
  method: "ONLINE_TRANSFER",
});

export const buildAdminPaymentsPath = (query: TAdminPaymentListQuery): string => {
  const parsed = adminPaymentListQuerySchema.safeParse(query);
  const value = parsed.success ? parsed.data : adminPaymentListQuerySchema.parse({});
  const params = new URLSearchParams({
    page: String(value.page),
    limit: String(value.limit),
  });
  if (value.q) params.set("q", value.q);
  if (value.status) params.set("status", value.status);
  if (value.method) params.set("method", value.method);
  if (value.orderId) params.set("orderId", value.orderId);
  return `payments?${params.toString()}`;
};

export const buildAdminPaymentsApiUrl = (path: string): string => `/api/admin/${path}`;

export const buildAdminPaymentReviewApiUrl = (
  id: string,
  action: "confirm" | "reject",
): string => `/api/admin/payments/${encodeURIComponent(id)}/${action}`;
