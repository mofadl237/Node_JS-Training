import {
  ORDER_STATUS_VALUES,
  PAYMENT_STATUS_VALUES,
} from "@/validation/adminOrderCommon";
import {
  adminOrderListQuerySchema,
  type TAdminOrderListQuery,
} from "@/validation/adminOrderList";

export type TAdminOrdersSearchParam = string | string[] | undefined;
export type TAdminOrdersSearchParams = Readonly<
  Record<string, TAdminOrdersSearchParam>
>;

const first = (value: TAdminOrdersSearchParam): string | undefined => {
  if (Array.isArray(value)) return value[0];
  return value;
};

const pickEnum = <T extends string>(
  values: readonly T[],
  value: string | undefined,
): T | undefined => {
  const trimmed = value?.trim();
  return values.find((candidate) => candidate === trimmed);
};

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const dateStart = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  return DATE_ONLY.test(value) ? `${value}T00:00:00.000Z` : value;
};

const dateEnd = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  return DATE_ONLY.test(value) ? `${value}T23:59:59.999Z` : value;
};

const pageFrom = (value: string | undefined): number => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

const queryFrom = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, 200) : undefined;
};

export const normalizeAdminOrdersQuery = (
  params: TAdminOrdersSearchParams,
): TAdminOrderListQuery => {
  const candidate = {
    status: pickEnum(ORDER_STATUS_VALUES, first(params.status)),
    paymentStatus: pickEnum(PAYMENT_STATUS_VALUES, first(params.paymentStatus)),
    createdFrom: dateStart(first(params.from) ?? first(params.createdFrom)),
    createdTo: dateEnd(first(params.to) ?? first(params.createdTo)),
    q: queryFrom(first(params.q)),
    page: pageFrom(first(params.page)),
    limit: 20,
  };
  const parsed = adminOrderListQuerySchema.safeParse(candidate);
  if (parsed.success) return parsed.data;

  const withoutRange = adminOrderListQuerySchema.safeParse({
    ...candidate,
    createdFrom: undefined,
    createdTo: undefined,
  });
  return withoutRange.success
    ? withoutRange.data
    : adminOrderListQuerySchema.parse({});
};

export const buildAdminOrdersPath = (query: TAdminOrderListQuery): string => {
  const parsed = adminOrderListQuerySchema.safeParse(query);
  const value = parsed.success ? parsed.data : adminOrderListQuerySchema.parse({});
  const params = new URLSearchParams({
    page: String(value.page),
    limit: String(value.limit),
  });
  if (value.status) params.set("status", value.status);
  if (value.paymentStatus) params.set("paymentStatus", value.paymentStatus);
  if (value.createdFrom) params.set("createdFrom", value.createdFrom);
  if (value.createdTo) params.set("createdTo", value.createdTo);
  if (value.q) params.set("q", value.q);
  return `admin-views/orders?${params.toString()}`;
};

export const buildAdminOrdersApiUrl = (path: string): string => `/api/admin/${path}`;

export const buildAdminOrderViewApiUrl = (id: string): string =>
  `/api/admin/admin-views/orders/${encodeURIComponent(id)}`;

export const buildAdminOrderStatusApiUrl = (id: string): string =>
  `/api/admin/orders/${encodeURIComponent(id)}/status`;
