import type {
  ICouponCreatePayload,
  ICouponListArgs,
  ICouponRow,
  IDeleteCouponRequest,
  IUnwrapped,
  IUpdateCouponRequest,
} from "@/interface";
import {
  adminCouponsListUrl,
  adminCouponUrl,
} from "@/lib/adminPromotionUrls";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import {
  adminCouponIdSchema,
  adminCouponListSchema,
  adminCouponRowSchema,
} from "@/validation/adminCoupon";
import {
  adminCouponCreatePayloadSchema,
  adminCouponUpdatePayloadSchema,
} from "@/validation/adminCouponForm";
import { adminEmptyResultSchema } from "@/validation/adminLogin";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";
import { dashboardApi } from "./dashboardApi";

const dashboardCouponApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminCoupons: build.query<IUnwrapped<ICouponRow[]>, ICouponListArgs>({
      queryFn: (args) =>
        requestAdmin({
          url: adminCouponsListUrl(args),
          method: "GET",
          schema: adminCouponListSchema,
          metaSchema: adminPaginationMetaSchema,
        }),
      providesTags: ["AdminCoupons"],
    }),
    createCoupon: build.mutation<IUnwrapped<ICouponRow>, ICouponCreatePayload>({
      queryFn: (body) => {
        const parsed = adminCouponCreatePayloadSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/coupons",
          method: "POST",
          body: parsed.data,
          schema: adminCouponRowSchema,
        });
      },
      invalidatesTags: ["AdminCoupons"],
    }),
    updateCoupon: build.mutation<IUnwrapped<ICouponRow>, IUpdateCouponRequest>({
      queryFn: ({ id, body }) => {
        const parsedId = adminCouponIdSchema.safeParse(id);
        const parsedBody = adminCouponUpdatePayloadSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: adminCouponUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminCouponRowSchema,
        });
      },
      invalidatesTags: ["AdminCoupons"],
    }),
    deleteCoupon: build.mutation<IUnwrapped<null>, IDeleteCouponRequest>({
      queryFn: ({ id }) => {
        const parsedId = adminCouponIdSchema.safeParse(id);
        if (!parsedId.success) return dashboardValidationError();
        return requestAdmin({
          url: adminCouponUrl(parsedId.data),
          method: "DELETE",
          schema: adminEmptyResultSchema,
        });
      },
      invalidatesTags: ["AdminCoupons"],
    }),
  }),
});

export const {
  useCreateCouponMutation,
  useDeleteCouponMutation,
  useGetAdminCouponsQuery,
  useUpdateCouponMutation,
} = dashboardCouponApi;
