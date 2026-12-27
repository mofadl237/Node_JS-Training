import type { IUnwrapped } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import {
  branchOptionsSchema, branchDraftSchema, branchCreateSchema, branchQuoteSchema, branchResultSchema,
  type TBranchCreate, type TBranchDraft, type TBranchPackage, type TBranchQuote, type TBranchResult,
} from "@/validation/adminBranchOrder";
import { dashboardApi } from "./dashboardApi";

const base = "/api/admin/orders/branch";
const branchApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    searchBranchPackages: build.query<IUnwrapped<TBranchPackage[]>, string>({
      queryFn: (q) => requestAdmin({ url: `${base}/packages?q=${encodeURIComponent(q)}`, method: "GET", schema: branchOptionsSchema }),
      providesTags: ["AdminPackages", "AdminProducts"],
    }),
    quoteBranch: build.mutation<IUnwrapped<TBranchQuote>, TBranchDraft>({
      queryFn: (input) => {
        const parsed = branchDraftSchema.safeParse(input);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({ url: `${base}/quote`, method: "POST", body: parsed.data, schema: branchQuoteSchema });
      },
    }),
    createBranch: build.mutation<IUnwrapped<TBranchResult>, TBranchCreate>({
      queryFn: (input) => {
        const parsed = branchCreateSchema.safeParse(input);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({ url: `${base}/create`, method: "POST", body: parsed.data, schema: branchResultSchema });
      },
      invalidatesTags: ["AdminOrders", "AdminPayments"],
    }),
  }),
});

export const { useSearchBranchPackagesQuery, useQuoteBranchMutation, useCreateBranchMutation } = branchApi;
