import type {
  ICodSettlementRequest,
  IShippingCarrier,
  IShipmentCreateRequest,
  IShipmentStatusRequest,
  IUnwrapped,
} from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { adminShipmentIdSchema } from "@/validation/adminOrderCommon";
import { adminShippingCarrierListSchema } from "@/validation/adminShippingCarrier";
import {
  adminCodSettlementBodySchema,
  adminShipmentActionResultSchema,
  adminShipmentCreateBodySchema,
  adminShipmentStatusBodySchema,
  shipmentCostSchema,
  type TAdminShipmentActionResult,
} from "@/validation/adminShipmentActions";
import { dashboardApi } from "./dashboardApi";

const CARRIERS_URL =
  "/api/admin/shipping-carriers?isActive=true&page=1&limit=100&sortBy=name&sortOrder=asc";

const shipmentUrl = (id: string, action: "status" | "cod-settlement" | "actual-cost"): string =>
  `/api/admin/shipments/${encodeURIComponent(id)}/${action}`;

const dashboardShipmentApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    recordShipmentCost: build.mutation<IUnwrapped<TAdminShipmentActionResult>, { id: string; actualCost: string }>({
      queryFn: ({ id, actualCost }) => {
        const parsed = shipmentCostSchema.safeParse({ actualCost });
        if (!parsed.success || !adminShipmentIdSchema.safeParse(id).success) return dashboardValidationError();
        return requestAdmin({ url: shipmentUrl(id, "actual-cost"), method: "POST", body: parsed.data, schema: adminShipmentActionResultSchema });
      },
      invalidatesTags: ["AdminOrders", "AdminOrder", "AdminPayments"],
    }),
    getAdminShippingCarriers: build.query<IUnwrapped<IShippingCarrier[]>, void>({
      queryFn: () =>
        requestAdmin({
          url: CARRIERS_URL,
          method: "GET",
          schema: adminShippingCarrierListSchema,
        }),
      providesTags: ["AdminCarriers"],
    }),
    createAdminShipment: build.mutation<
      IUnwrapped<TAdminShipmentActionResult>,
      IShipmentCreateRequest
    >({
      queryFn: ({ body }) => {
        const parsed = adminShipmentCreateBodySchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/shipments",
          method: "POST",
          body: parsed.data,
          schema: adminShipmentActionResultSchema,
        });
      },
      invalidatesTags: ["AdminOrders", "AdminOrder"],
    }),
    changeAdminShipmentStatus: build.mutation<
      IUnwrapped<TAdminShipmentActionResult>,
      IShipmentStatusRequest
    >({
      queryFn: ({ id, body }) => {
        const parsedId = adminShipmentIdSchema.safeParse(id);
        const parsedBody = adminShipmentStatusBodySchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: shipmentUrl(parsedId.data, "status"),
          method: "POST",
          body: parsedBody.data,
          schema: adminShipmentActionResultSchema,
        });
      },
      invalidatesTags: ["AdminOrders", "AdminOrder"],
    }),
    settleAdminCod: build.mutation<
      IUnwrapped<TAdminShipmentActionResult>,
      ICodSettlementRequest
    >({
      queryFn: ({ id, body }) => {
        const parsedId = adminShipmentIdSchema.safeParse(id);
        const parsedBody = adminCodSettlementBodySchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: shipmentUrl(parsedId.data, "cod-settlement"),
          method: "POST",
          body: parsedBody.data,
          schema: adminShipmentActionResultSchema,
        });
      },
      invalidatesTags: ["AdminOrders", "AdminOrder", "AdminPayments"],
    }),
  }),
});

export const {
  useRecordShipmentCostMutation,
  useChangeAdminShipmentStatusMutation,
  useCreateAdminShipmentMutation,
  useGetAdminShippingCarriersQuery,
  useLazyGetAdminShippingCarriersQuery,
  useSettleAdminCodMutation,
} = dashboardShipmentApi;
