import type {
  IDeleteShippingTariffRequest,
  IShippingCarrierCreatePayload,
  IShippingCarrierRow,
  IShippingTariffCreatePayload,
  IShippingTariffRow,
  IUnwrapped,
  IUpdateShippingTariffRequest,
} from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import {
  adminShippingCarriersUrl,
  adminShippingTariffsUrl,
  adminShippingTariffUrl,
} from "@/lib/adminShippingUrls";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { adminShippingCarrierListSchema, adminShippingCarrierSchema } from "@/validation/adminShippingCarrier";
import {
  adminShippingCarrierPayloadSchema,
  adminShippingTariffPayloadSchema,
} from "@/validation/adminShippingTariffForm";
import {
  adminShippingTariffIdSchema,
  adminShippingTariffListSchema,
  adminShippingTariffRowSchema,
} from "@/validation/adminShippingTariff";
import { adminEmptyResultSchema } from "@/validation/adminLogin";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";
import { dashboardApi } from "./dashboardApi";

const dashboardShippingApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminShippingCarriers: build.query<IUnwrapped<IShippingCarrierRow[]>, void>({
      queryFn: () =>
        requestAdmin({
          url: adminShippingCarriersUrl(),
          method: "GET",
          schema: adminShippingCarrierListSchema,
          metaSchema: adminPaginationMetaSchema,
        }),
      providesTags: ["AdminCarriers"],
    }),
    createShippingCarrier: build.mutation<IUnwrapped<IShippingCarrierRow>, IShippingCarrierCreatePayload>({
      queryFn: (body) => {
        const parsed = adminShippingCarrierPayloadSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/shipping-carriers",
          method: "POST",
          body: parsed.data,
          schema: adminShippingCarrierSchema,
        });
      },
      invalidatesTags: ["AdminCarriers"],
    }),
    getAdminShippingTariffs: build.query<IUnwrapped<IShippingTariffRow[]>, void>({
      queryFn: () =>
        requestAdmin({
          url: adminShippingTariffsUrl(),
          method: "GET",
          schema: adminShippingTariffListSchema,
          metaSchema: adminPaginationMetaSchema,
        }),
      providesTags: ["AdminShippingTariffs"],
    }),
    createShippingTariff: build.mutation<IUnwrapped<IShippingTariffRow>, IShippingTariffCreatePayload>({
      queryFn: (body) => {
        const parsed = adminShippingTariffPayloadSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/shipping-tariffs",
          method: "POST",
          body: parsed.data,
          schema: adminShippingTariffRowSchema,
        });
      },
      invalidatesTags: ["AdminShippingTariffs"],
    }),
    updateShippingTariff: build.mutation<IUnwrapped<IShippingTariffRow>, IUpdateShippingTariffRequest>({
      queryFn: ({ id, body }) => {
        const parsedId = adminShippingTariffIdSchema.safeParse(id);
        const parsedBody = adminShippingTariffPayloadSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: adminShippingTariffUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminShippingTariffRowSchema,
        });
      },
      invalidatesTags: ["AdminShippingTariffs"],
    }),
    deleteShippingTariff: build.mutation<IUnwrapped<null>, IDeleteShippingTariffRequest>({
      queryFn: ({ id }) => {
        const parsedId = adminShippingTariffIdSchema.safeParse(id);
        if (!parsedId.success) return dashboardValidationError();
        return requestAdmin({
          url: adminShippingTariffUrl(parsedId.data),
          method: "DELETE",
          schema: adminEmptyResultSchema,
        });
      },
      invalidatesTags: ["AdminShippingTariffs"],
    }),
  }),
});

export const {
  useCreateShippingCarrierMutation,
  useCreateShippingTariffMutation,
  useDeleteShippingTariffMutation,
  useGetAdminShippingCarriersQuery,
  useGetAdminShippingTariffsQuery,
  useUpdateShippingTariffMutation,
} = dashboardShippingApi;
