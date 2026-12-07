import type {
  IAdminCategory,
  IAdminCategoryListArgs,
  IAdminCategoryUpdatePayload,
  IAdminSubcategory,
  IAdminSubcategoryListArgs,
  IAdminSubcategoryUpdatePayload,
  ICreateCategoryRequest,
  ICreateSubcategoryRequest,
  IUnwrapped,
  IUpdateCategoryRequest,
  IUpdateSubcategoryRequest,
} from "@/interface";
import { adminCategoriesUrl, requestAdmin } from "@/lib/adminClientFetch";
import {
  adminCategoryUrl,
  adminSubcategoryListUrl,
  adminSubcategoryUrl,
} from "@/lib/adminCatalogUrls";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { adminPaginationMetaSchema } from "@/validation/adminProduct";
import {
  adminCategoryIdSchema,
  adminCategoryListSchema,
  adminCategoryRowSchema,
} from "@/validation/adminCategory";
import {
  adminCategoryCreateSchema,
  adminCategoryUpdateSchema,
} from "@/validation/adminCategoryForm";
import {
  adminSubcategoryIdSchema,
  adminSubcategoryListSchema,
  adminSubcategorySchema,
} from "@/validation/adminSubcategory";
import {
  adminSubcategoryCreateSchema,
  adminSubcategoryUpdateSchema,
} from "@/validation/adminSubcategoryForm";
import { dashboardApi } from "./dashboardApi";

const dashboardCatalogApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminCategories: build.query<IUnwrapped<IAdminCategory[]>, IAdminCategoryListArgs>({
      queryFn: (args) =>
        requestAdmin({
          url: adminCategoriesUrl(args),
          method: "GET",
          schema: adminCategoryListSchema,
          metaSchema: adminPaginationMetaSchema,
        }),
      providesTags: ["AdminCategories"],
    }),
    getAdminSubcategories: build.query<
      IUnwrapped<IAdminSubcategory[]>,
      IAdminSubcategoryListArgs
    >({
      queryFn: (args) =>
        requestAdmin({
          url: adminSubcategoryListUrl(args),
          method: "GET",
          schema: adminSubcategoryListSchema,
          metaSchema: adminPaginationMetaSchema,
        }),
      providesTags: ["AdminCategories"],
    }),
    createCategory: build.mutation<IUnwrapped<IAdminCategory>, ICreateCategoryRequest>({
      queryFn: ({ body }) => {
        const parsed = adminCategoryCreateSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/categories",
          method: "POST",
          body: parsed.data,
          schema: adminCategoryRowSchema,
        });
      },
      invalidatesTags: ["AdminCategories", "AdminProducts"],
    }),
    updateCategory: build.mutation<IUnwrapped<IAdminCategory>, IUpdateCategoryRequest>({
      queryFn: ({ id, body }: { id: string; body: IAdminCategoryUpdatePayload }) => {
        const parsedId = adminCategoryIdSchema.safeParse(id);
        const parsedBody = adminCategoryUpdateSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: adminCategoryUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminCategoryRowSchema,
        });
      },
      invalidatesTags: ["AdminCategories", "AdminProducts"],
    }),
    createSubcategory: build.mutation<IUnwrapped<IAdminSubcategory>, ICreateSubcategoryRequest>({
      queryFn: ({ body }) => {
        const parsed = adminSubcategoryCreateSchema.safeParse(body);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: "/api/admin/subcategories",
          method: "POST",
          body: parsed.data,
          schema: adminSubcategorySchema,
        });
      },
      invalidatesTags: ["AdminCategories", "AdminProducts"],
    }),
    updateSubcategory: build.mutation<IUnwrapped<IAdminSubcategory>, IUpdateSubcategoryRequest>({
      queryFn: ({ id, body }: { id: string; body: IAdminSubcategoryUpdatePayload }) => {
        const parsedId = adminSubcategoryIdSchema.safeParse(id);
        const parsedBody = adminSubcategoryUpdateSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return dashboardValidationError();
        return requestAdmin({
          url: adminSubcategoryUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminSubcategorySchema,
        });
      },
      invalidatesTags: ["AdminCategories", "AdminProducts"],
    }),
  }),
});

export const {
  useCreateCategoryMutation,
  useCreateSubcategoryMutation,
  useGetAdminCategoriesQuery,
  useGetAdminSubcategoriesQuery,
  useUpdateCategoryMutation,
  useUpdateSubcategoryMutation,
} = dashboardCatalogApi;
