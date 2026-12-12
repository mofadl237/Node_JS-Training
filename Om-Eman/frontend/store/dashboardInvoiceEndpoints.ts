import type {
  IInvoiceIssueRequest,
  IInvoiceVoidRequest,
  IUnwrapped,
} from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { adminInvoiceIdSchema } from "@/validation/adminOrderCommon";
import {
  adminInvoiceActionResultSchema,
  adminInvoiceIssueBodySchema,
  adminInvoiceVoidBodySchema,
  type TAdminInvoiceActionResult,
} from "@/validation/adminInvoiceActions";
import { dashboardApi } from "./dashboardApi";

const dashboardInvoiceApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    issueAdminInvoice: build.mutation<
      IUnwrapped<TAdminInvoiceActionResult>,
      IInvoiceIssueRequest
    >({
      queryFn: ({ body }) => {
        const parsed = adminInvoiceIssueBodySchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/invoices",
          method: "POST",
          body: parsed.data,
          schema: adminInvoiceActionResultSchema,
        });
      },
      invalidatesTags: ["AdminOrders", "AdminOrder"],
    }),
    voidAdminInvoice: build.mutation<
      IUnwrapped<TAdminInvoiceActionResult>,
      IInvoiceVoidRequest
    >({
      queryFn: ({ id, body }) => {
        const parsedId = adminInvoiceIdSchema.safeParse(id);
        const parsedBody = adminInvoiceVoidBodySchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: `/api/admin/invoices/${encodeURIComponent(parsedId.data)}/void`,
          method: "POST",
          body: parsedBody.data,
          schema: adminInvoiceActionResultSchema,
        });
      },
      invalidatesTags: ["AdminOrders", "AdminOrder"],
    }),
  }),
});

export const { useIssueAdminInvoiceMutation, useVoidAdminInvoiceMutation } =
  dashboardInvoiceApi;
