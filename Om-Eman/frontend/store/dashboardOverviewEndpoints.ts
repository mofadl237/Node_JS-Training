import type { IUnwrapped } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { adminOverviewSchema, costResultSchema, newOrdersSchema, reconcileSchema, type TAdminOverview, type TReconcile } from "@/validation/adminOverview";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { dashboardApi } from "./dashboardApi";

const overviewApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    recordHistoricalCost: build.mutation<IUnwrapped<{ id: string }>, TReconcile>({
      queryFn: (value) => {
        const parsed = reconcileSchema.safeParse(value);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({ url: "/api/admin/operations/reconcile", method: "POST", body: parsed.data, schema: costResultSchema });
      },
      invalidatesTags: ["AdminPayments"],
    }),
    getAdminOverview: build.query<IUnwrapped<TAdminOverview>, string>({
      queryFn: (month) => requestAdmin({
        url: `/api/admin/admin-views/overview${month ? `?month=${encodeURIComponent(month)}` : ""}`,
        method: "GET", schema: adminOverviewSchema,
      }),
      providesTags: ["AdminOrders", "AdminPayments"],
      keepUnusedDataFor: 0,
    }),
    getNewOrders: build.query<IUnwrapped<{ count: number }>, void>({
      queryFn: () => requestAdmin({
        url: "/api/admin/admin-views/new-orders", method: "GET", schema: newOrdersSchema,
      }),
      providesTags: ["AdminOrders"],
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetAdminOverviewQuery, useGetNewOrdersQuery, useRecordHistoricalCostMutation } = overviewApi;
