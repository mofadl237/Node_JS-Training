import type {
  IAdminProductImage,
  IAdminProductImageListArgs,
  IAdminProductImageUpdatePayload,
  ICreateProductImageRequest,
  IProductImageByIdArgs,
  IUnwrapped,
  IUpdateProductImageRequest,
} from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import {
  adminProductImageListUrl,
  adminProductImageSetPrimaryUrl,
  adminProductImageUrl,
} from "@/lib/adminImageUrls";
import { adminEmptyResultSchema } from "@/validation/adminLogin";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";
import {
  adminProductImageCreateSchema,
  adminProductImageIdSchema,
  adminProductImageListSchema,
  adminProductImageReorderSchema,
  adminProductImageRowSchema,
  adminProductImageUpdateSchema,
} from "@/validation/adminProductImage";
import { dashboardApi } from "./dashboardApi";

const dashboardImageApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminProductImages: build.query<
      IUnwrapped<IAdminProductImage[]>,
      IAdminProductImageListArgs
    >({
      queryFn: (args) =>
        requestAdmin({
          url: adminProductImageListUrl(args),
          method: "GET",
          schema: adminProductImageListSchema,
          metaSchema: adminPaginationMetaSchema,
        }),
      providesTags: ["AdminImages"],
    }),
    getAdminProductImageById: build.query<IUnwrapped<IAdminProductImage>, IProductImageByIdArgs>({
      queryFn: ({ id }) => {
        const parsedId = adminProductImageIdSchema.safeParse(id);
        if (!parsedId.success) return dashboardValidationError();
        return requestAdmin({
          url: adminProductImageUrl(parsedId.data),
          method: "GET",
          schema: adminProductImageRowSchema,
        });
      },
      providesTags: (_result, _error, args) => [{ type: "AdminImages", id: args.id }],
    }),
    createProductImage: build.mutation<
      IUnwrapped<IAdminProductImage>,
      ICreateProductImageRequest
    >({
      queryFn: ({ body }) => {
        const parsed = adminProductImageCreateSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/product-images",
          method: "POST",
          body: parsed.data,
          schema: adminProductImageRowSchema,
        });
      },
      invalidatesTags: ["AdminImages", "AdminProducts"],
    }),
    updateProductImage: build.mutation<
      IUnwrapped<IAdminProductImage>,
      IUpdateProductImageRequest
    >({
      queryFn: ({ id, body }: { id: string; body: IAdminProductImageUpdatePayload }) => {
        const parsedId = adminProductImageIdSchema.safeParse(id);
        const parsedBody = adminProductImageUpdateSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: adminProductImageUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminProductImageRowSchema,
        });
      },
      invalidatesTags: ["AdminImages", "AdminProducts"],
    }),
    setPrimaryProductImage: build.mutation<IUnwrapped<IAdminProductImage>, IProductImageByIdArgs>({
      queryFn: ({ id }) => {
        const parsedId = adminProductImageIdSchema.safeParse(id);
        if (!parsedId.success) return dashboardValidationError();
        return requestAdmin({
          url: adminProductImageSetPrimaryUrl(parsedId.data),
          method: "POST",
          schema: adminProductImageRowSchema,
        });
      },
      invalidatesTags: ["AdminImages", "AdminProducts"],
    }),
    reorderProductImages: build.mutation<
      IUnwrapped<IAdminProductImage[]>,
      { imageIdA: string; imageIdB: string }
    >({
      queryFn: (body) => {
        const parsed = adminProductImageReorderSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/product-images/reorder",
          method: "POST",
          body: parsed.data,
          schema: adminProductImageListSchema,
        });
      },
      invalidatesTags: ["AdminImages", "AdminProducts"],
    }),
    deleteProductImage: build.mutation<IUnwrapped<null>, IProductImageByIdArgs>({
      queryFn: ({ id }) => {
        const parsedId = adminProductImageIdSchema.safeParse(id);
        if (!parsedId.success) return dashboardValidationError();
        return requestAdmin({
          url: adminProductImageUrl(parsedId.data),
          method: "DELETE",
          schema: adminEmptyResultSchema,
        });
      },
      invalidatesTags: ["AdminImages", "AdminProducts"],
    }),
  }),
});

export const {
  useCreateProductImageMutation,
  useDeleteProductImageMutation,
  useGetAdminProductImageByIdQuery,
  useGetAdminProductImagesQuery,
  useReorderProductImagesMutation,
  useSetPrimaryProductImageMutation,
  useUpdateProductImageMutation,
} = dashboardImageApi;
