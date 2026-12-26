import { baseApi, unwrapEnvelope } from "@/store/baseApi";
import type { IApiSuccess } from "@/interface/api";
import { accountOrdersSchema, type TAccountOrders } from "@/validation/accountOrders";

interface IAccountOrdersQuery {
  customerId: string;
  currentPage: number;
  historyPage: number;
}

const accountOrdersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAccountOrders: build.query<TAccountOrders, IAccountOrdersQuery>({
      query: ({ currentPage, historyPage }) => ({
        url: "/store/account/orders", params: { currentPage, historyPage }, cache: "no-store",
      }),
      keepUnusedDataFor: 0,
      transformResponse: (response: IApiSuccess<unknown>) =>
        accountOrdersSchema.parse(unwrapEnvelope(response).data),
    }),
  }),
});

export const { useGetAccountOrdersQuery } = accountOrdersApi;
