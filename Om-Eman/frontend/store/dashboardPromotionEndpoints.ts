import type {
  IDeletePromotionRequest,
  IPromotionCreatePayload,
  IPromotionListArgs,
  IPromotionRow,
  IUnwrapped,
  IUpdatePromotionRequest,
} from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import {
  adminPromotionsListUrl,
  adminPromotionUrl,
} from "@/lib/adminPromotionUrls";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import {
  adminPromotionIdSchema,
  adminPromotionListSchema,
  adminPromotionRowSchema,
} from "@/validation/adminPromotion";
import {
  adminPromotionCreatePayloadSchema,
  adminPromotionUpdatePayloadSchema,
} from "@/validation/adminPromotionForm";
import { adminEmptyResultSchema } from "@/validation/adminLogin";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";
import { dashboardApi } from "./dashboardApi";

const dashboardPromotionApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminPromotions: build.query<
      IUnwrapped<IPromotionRow[]>,
      IPromotionListArgs
    >({
      queryFn: (args) =>
        requestAdmin({
          url: adminPromotionsListUrl(args),
          method: "GET",
          schema: adminPromotionListSchema,
          metaSchema: adminPaginationMetaSchema,
        }),
      providesTags: ["AdminPromotions"],
    }),
    createPromotion: build.mutation<
      IUnwrapped<IPromotionRow>,
      IPromotionCreatePayload
    >({
      queryFn: (body) => {
        const parsed = adminPromotionCreatePayloadSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/promotions",
          method: "POST",
          body: parsed.data,
          schema: adminPromotionRowSchema,
        });
      },
      invalidatesTags: ["AdminPromotions"],
    }),
    updatePromotion: build.mutation<
      IUnwrapped<IPromotionRow>,
      IUpdatePromotionRequest
    >({
      queryFn: ({ id, body }) => {
        const parsedId = adminPromotionIdSchema.safeParse(id);
        const parsedBody = adminPromotionUpdatePayloadSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: adminPromotionUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminPromotionRowSchema,
        });
      },
      invalidatesTags: ["AdminPromotions"],
    }),
    deletePromotion: build.mutation<IUnwrapped<null>, IDeletePromotionRequest>({
      queryFn: ({ id }) => {
        const parsedId = adminPromotionIdSchema.safeParse(id);
        if (!parsedId.success) return dashboardValidationError();
        return requestAdmin({
          url: adminPromotionUrl(parsedId.data),
          method: "DELETE",
          schema: adminEmptyResultSchema,
        });
      },
      invalidatesTags: ["AdminPromotions", "AdminCoupons"],
    }),
  }),
});

export const {
  useCreatePromotionMutation,
  useDeletePromotionMutation,
  useGetAdminPromotionsQuery,
  useUpdatePromotionMutation,
} = dashboardPromotionApi;
