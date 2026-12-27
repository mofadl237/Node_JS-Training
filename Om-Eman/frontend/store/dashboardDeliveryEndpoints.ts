import type { IUnwrapped } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { invoiceDeliverySchema, type TInvoiceDelivery } from "@/validation/adminInvoiceDelivery";
import { dashboardApi } from "./dashboardApi";

const deliveryApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getDelivery: build.query<IUnwrapped<TInvoiceDelivery>, string>({
      queryFn: (id) => requestAdmin({
        url: `/api/admin/invoices/${encodeURIComponent(id)}/delivery`, method: "GET", schema: invoiceDeliverySchema,
      }),
      keepUnusedDataFor: 0,
    }),
    retryDelivery: build.mutation<IUnwrapped<TInvoiceDelivery>, string>({
      queryFn: (id) => requestAdmin({
        url: `/api/admin/invoices/${encodeURIComponent(id)}/retry-delivery`, method: "POST", schema: invoiceDeliverySchema,
      }),
    }),
  }),
});

export const { useGetDeliveryQuery, useRetryDeliveryMutation } = deliveryApi;
