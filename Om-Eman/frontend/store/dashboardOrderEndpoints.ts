import type {
  IOrderListRow,
  IOrderStatusChangeRequest,
  IOrderView,
  IPaymentConfirmRequest,
  IPaymentRejectRequest,
  IPaymentRow,
  IUnwrapped,
} from "@/interface";
import {
  buildAdminOrderStatusApiUrl,
  buildAdminOrderViewApiUrl,
  buildAdminOrdersApiUrl,
  buildAdminOrdersPath,
} from "@/lib/adminOrdersQuery";
import {
  buildAdminPaymentReviewApiUrl,
  buildAdminPaymentsApiUrl,
  buildAdminPaymentsPath,
} from "@/lib/adminPaymentsQuery";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { adminOrderIdSchema, adminPaymentIdSchema } from "@/validation/adminOrderCommon";
import {
  adminOrderActionResultSchema,
  adminOrderStatusBodySchema,
  type TAdminOrderActionResult,
} from "@/validation/adminOrderActions";
import {
  adminOrderListQuerySchema,
  adminOrderListSchema,
  type TAdminOrderListQuery,
} from "@/validation/adminOrderList";
import { adminOrderViewSchema } from "@/validation/adminOrderView";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";
import {
  adminPaymentListQuerySchema,
  adminPaymentListSchema,
  adminPaymentRejectBodySchema,
  adminPaymentReviewResultSchema,
  type TAdminPaymentListQuery,
  type TAdminPaymentReviewResult,
} from "@/validation/adminPayments";
import { dashboardApi } from "./dashboardApi";

const dashboardOrderApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminOrders: build.query<IUnwrapped<IOrderListRow[]>, TAdminOrderListQuery>({
      queryFn: (args) => {
        const parsed = adminOrderListQuerySchema.safeParse(args);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: buildAdminOrdersApiUrl(buildAdminOrdersPath(parsed.data)),
          method: "GET",
          schema: adminOrderListSchema,
          metaSchema: adminPaginationMetaSchema,
        });
      },
      providesTags: ["AdminOrders"],
    }),
    getAdminOrderById: build.query<IUnwrapped<IOrderView>, { id: string }>({
      queryFn: ({ id }) => {
        const parsedId = adminOrderIdSchema.safeParse(id);
        if (!parsedId.success) return dashboardValidationError();
        return requestAdmin({
          url: buildAdminOrderViewApiUrl(parsedId.data),
          method: "GET",
          schema: adminOrderViewSchema,
        });
      },
      providesTags: (_result, _error, arg) => [{ type: "AdminOrder", id: arg.id }],
    }),
    changeAdminOrderStatus: build.mutation<
      IUnwrapped<TAdminOrderActionResult>,
      IOrderStatusChangeRequest
    >({
      queryFn: ({ id, body }) => {
        const parsedId = adminOrderIdSchema.safeParse(id);
        const parsedBody = adminOrderStatusBodySchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: buildAdminOrderStatusApiUrl(parsedId.data),
          method: "POST",
          body: parsedBody.data,
          schema: adminOrderActionResultSchema,
        });
      },
      invalidatesTags: (_result, _error, arg) => [
        "AdminOrders",
        { type: "AdminOrder", id: arg.id },
      ],
    }),
    getAdminPayments: build.query<
      IUnwrapped<IPaymentRow[]>,
      TAdminPaymentListQuery
    >({
      queryFn: (args) => {
        const parsed = adminPaymentListQuerySchema.safeParse(args);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: buildAdminPaymentsApiUrl(buildAdminPaymentsPath(parsed.data)),
          method: "GET",
          schema: adminPaymentListSchema,
          metaSchema: adminPaginationMetaSchema,
        });
      },
      providesTags: ["AdminPayments"],
    }),
    confirmAdminPayment: build.mutation<
      IUnwrapped<TAdminPaymentReviewResult>,
      IPaymentConfirmRequest
    >({
      queryFn: ({ id }) => {
        const parsedId = adminPaymentIdSchema.safeParse(id);
        if (!parsedId.success) return dashboardValidationError();
        return requestAdmin({
          url: buildAdminPaymentReviewApiUrl(parsedId.data, "confirm"),
          method: "POST",
          schema: adminPaymentReviewResultSchema,
        });
      },
      invalidatesTags: ["AdminPayments", "AdminOrders", "AdminOrder"],
    }),
    rejectAdminPayment: build.mutation<
      IUnwrapped<TAdminPaymentReviewResult>,
      IPaymentRejectRequest
    >({
      queryFn: ({ id, body }) => {
        const parsedId = adminPaymentIdSchema.safeParse(id);
        const parsedBody = adminPaymentRejectBodySchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: buildAdminPaymentReviewApiUrl(parsedId.data, "reject"),
          method: "POST",
          body: parsedBody.data,
          schema: adminPaymentReviewResultSchema,
        });
      },
      invalidatesTags: ["AdminPayments", "AdminOrders", "AdminOrder"],
    }),
  }),
});

export const {
  useChangeAdminOrderStatusMutation,  useConfirmAdminPaymentMutation,
  useGetAdminOrderByIdQuery,
  useGetAdminOrdersQuery,
  useGetAdminPaymentsQuery,
  useRejectAdminPaymentMutation,
} = dashboardOrderApi;
