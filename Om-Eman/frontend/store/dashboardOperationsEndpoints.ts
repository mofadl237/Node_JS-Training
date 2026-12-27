import type { IUnwrapped } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import {
  entrySchema, expensesSchema, inventorySchema, memberAccessSchema, memberSchema, newExpenseSchema, newMovementSchema, teamSchema,
  type TExpenses, type TStock, type TMember, type TMemberAccess, type TNewExpense, type TNewMovement,
} from "@/validation/adminOperations";
import { dashboardApi } from "./dashboardApi";

const base = "/api/admin/operations";
type TEntry = IUnwrapped<{ id: string }>;

const operations = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getTeam: build.query<IUnwrapped<TMember[]>, void>({
      queryFn: () => requestAdmin({ url: `${base}/team`, method: "GET", schema: teamSchema }),
      providesTags: ["AdminTeam"], keepUnusedDataFor: 0,
    }),
    updateMember: build.mutation<IUnwrapped<TMember>, TMemberAccess>({
      queryFn: (value) => {
        const parsed = memberAccessSchema.safeParse(value);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({ url: `${base}/team`, method: "PATCH", body: parsed.data, schema: memberSchema });
      }, invalidatesTags: ["AdminTeam"],
    }),
    getExpenses: build.query<IUnwrapped<TExpenses>, string>({
      queryFn: (month) => requestAdmin({ url: `${base}/expenses?month=${encodeURIComponent(month)}`, method: "GET", schema: expensesSchema }),
      providesTags: ["AdminExpenses"], keepUnusedDataFor: 0,
    }),
    addExpense: build.mutation<TEntry, TNewExpense>({
      queryFn: (value) => {
        const parsed = newExpenseSchema.safeParse(value);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({ url: `${base}/expenses`, method: "POST", body: parsed.data, schema: entrySchema });
      }, invalidatesTags: ["AdminExpenses", "AdminPayments"],
    }),
    voidExpense: build.mutation<TEntry, string>({
      queryFn: (id) => requestAdmin({ url: `${base}/expenses/void`, method: "POST", body: { id }, schema: entrySchema }),
      invalidatesTags: ["AdminExpenses", "AdminPayments"],
    }),
    getStock: build.query<IUnwrapped<TStock>, string>({
      queryFn: (month) => requestAdmin({ url: `${base}/inventory?month=${encodeURIComponent(month)}`, method: "GET", schema: inventorySchema }),
      providesTags: ["AdminStock", "AdminOrders"], keepUnusedDataFor: 0,
    }),
    moveStock: build.mutation<TEntry, TNewMovement>({
      queryFn: (value) => {
        const parsed = newMovementSchema.safeParse(value);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({ url: `${base}/inventory`, method: "POST", body: parsed.data, schema: entrySchema });
      }, invalidatesTags: ["AdminStock", "AdminPayments"],
    }),
  }),
});

export const { useGetTeamQuery, useUpdateMemberMutation, useGetExpensesQuery, useAddExpenseMutation,
  useVoidExpenseMutation, useGetStockQuery, useMoveStockMutation } = operations;
