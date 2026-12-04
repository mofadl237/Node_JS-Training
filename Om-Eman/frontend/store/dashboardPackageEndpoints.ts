import type {
  IAdminCategory,
  IAdminCategoryListArgs,
  IAdminPackageListArgs,
  IAdminPackageRow,
  IApiError,
  ICreatePackageRequest,
  IPackageByIdArgs,
  IPackageQuickActionRequest,
  IUnwrapped,
  IUpdatePackageRequest,
} from "@/interface";
import {
  adminCategoriesUrl,
  adminPackageListUrl,
  adminPackageUrl,
  requestAdmin,
} from "@/lib/adminClientFetch";
import {
  adminCategoryListSchema,
  adminPackageIdSchema,
  adminPackageListSchema,
  adminPackageRowSchema,
  packageCreatePayloadSchema,
  packageQuickActionSchema,
  packageUpdateFormSchema,
} from "@/validation";
import { dashboardApi } from "./dashboardApi";

const validationError = (): Promise<{ error: IApiError }> =>
  Promise.resolve({ error: { status: 400, message: "", code: "VALIDATION_ERROR" } });

const dashboardPackageApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminProductPackages: build.query<IUnwrapped<IAdminPackageRow[]>, IAdminPackageListArgs>({
      queryFn: (args) =>
        requestAdmin({
          url: adminPackageListUrl(args),
          method: "GET",
          schema: adminPackageListSchema,
        }),
      providesTags: ["AdminPackages"],
    }),
    getAdminPackageById: build.query<IUnwrapped<IAdminPackageRow>, IPackageByIdArgs>({
      queryFn: ({ id }) => {
        const parsedId = adminPackageIdSchema.safeParse(id);
        if (!parsedId.success) return validationError();
        return requestAdmin({
          url: adminPackageUrl(parsedId.data),
          method: "GET",
          schema: adminPackageRowSchema,
        });
      },
      providesTags: (_result, _error, args) => [{ type: "AdminPackages", id: args.id }],
    }),
    getAdminCategories: build.query<IUnwrapped<IAdminCategory[]>, IAdminCategoryListArgs>({
      queryFn: (args) =>
        requestAdmin({
          url: adminCategoriesUrl(args),
          method: "GET",
          schema: adminCategoryListSchema,
        }),
      providesTags: ["AdminPackages"],
    }),
    createPackage: build.mutation<IUnwrapped<IAdminPackageRow>, ICreatePackageRequest>({
      queryFn: ({ body }) => {
        const parsed = packageCreatePayloadSchema.safeParse(body);
        if (!parsed.success) return validationError();
        return requestAdmin({
          url: "/api/admin/product-packages",
          method: "POST",
          body: parsed.data,
          schema: adminPackageRowSchema,
        });
      },
      invalidatesTags: ["AdminPackages", "AdminProducts"],
    }),
    updatePackage: build.mutation<IUnwrapped<IAdminPackageRow>, IUpdatePackageRequest>({
      queryFn: ({ id, body }) => {
        const parsedId = adminPackageIdSchema.safeParse(id);
        const parsedBody = packageUpdateFormSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return validationError();
        return requestAdmin({
          url: adminPackageUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminPackageRowSchema,
        });
      },
      invalidatesTags: ["AdminPackages", "AdminProducts"],
    }),
    updatePackageQuickAction: build.mutation<
      IUnwrapped<IAdminPackageRow>,
      IPackageQuickActionRequest
    >({
      queryFn: ({ id, body }) => {
        const parsedId = adminPackageIdSchema.safeParse(id);
        const parsedBody = packageQuickActionSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return validationError();
        return requestAdmin({
          url: adminPackageUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminPackageRowSchema,
        });
      },
      invalidatesTags: ["AdminPackages", "AdminProducts"],
    }),
  }),
});

export const {
  useCreatePackageMutation,
  useGetAdminCategoriesQuery,
  useGetAdminPackageByIdQuery,
  useGetAdminProductPackagesQuery,
  useUpdatePackageMutation,
  useUpdatePackageQuickActionMutation,
} = dashboardPackageApi;
