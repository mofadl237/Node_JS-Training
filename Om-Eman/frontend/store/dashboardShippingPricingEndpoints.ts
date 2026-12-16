import type { IUnwrapped } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import {
  adminShippingBasePayloadSchema,
  adminShippingBaseResponseSchema,
  adminShippingOverridePayloadSchema,
  adminShippingPricingLocationIdSchema,
  adminShippingPricingStateSchema,
  adminGovernoratePriceResponseSchema,
} from "@/validation/adminShippingPricing";
import { dashboardApi } from "./dashboardApi";

type TState = IUnwrapped<
  ReturnType<typeof adminShippingPricingStateSchema.parse>
>;
type TBase = IUnwrapped<
  ReturnType<typeof adminShippingBaseResponseSchema.parse>
>;
type TOverride = IUnwrapped<
  ReturnType<typeof adminGovernoratePriceResponseSchema.parse>
>;
type TBaseBody = ReturnType<typeof adminShippingBasePayloadSchema.parse>;
type TOverrideBody = ReturnType<typeof adminShippingOverridePayloadSchema.parse>;

const dashboardShippingPricingApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminShippingPricing: build.query<TState, void>({
      queryFn: () =>
        requestAdmin({
          url: "/api/admin/shipping-pricing",
          method: "GET",
          schema: adminShippingPricingStateSchema,
        }),
      providesTags: ["AdminShippingPricing"],
    }),
    saveAdminShippingBase: build.mutation<TBase, TBaseBody>({
      queryFn: (body) => {
        const parsed = adminShippingBasePayloadSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/shipping-pricing/base",
          method: "PUT",
          body: parsed.data,
          schema: adminShippingBaseResponseSchema,
        });
      },
      invalidatesTags: ["AdminShippingPricing"],
    }),
    saveAdminShippingOverride: build.mutation<
      TOverride,
      { locationId: string; body: TOverrideBody }
    >({
      queryFn: ({ locationId, body }) => {
        const parsedId = adminShippingPricingLocationIdSchema.safeParse(locationId);
        const parsedBody = adminShippingOverridePayloadSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: `/api/admin/shipping-pricing/overrides/${parsedId.data}`,
          method: "PUT",
          body: parsedBody.data,
          schema: adminGovernoratePriceResponseSchema,
        });
      },
      invalidatesTags: ["AdminShippingPricing"],
    }),
  }),
});

export const {
  useGetAdminShippingPricingQuery,
  useSaveAdminShippingBaseMutation,
  useSaveAdminShippingOverrideMutation,
} = dashboardShippingPricingApi;
