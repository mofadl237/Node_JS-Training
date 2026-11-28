import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  IAdminLoginResult,
  IApiError,
  ICreateProductPayload,
  IEmployee,
  IProductByIdArgs,
  IProductRow,
  IProductStatusChangeRequest,
  IUnwrapped,
  IUpdateProductRequest,
} from "@/interface";
import {
  adminProductListUrl,
  adminProductUrl,
  requestAdmin,
  type IAdminProductListArgs,
} from "@/lib/adminClientFetch";
import {
  adminEmptyResultSchema,
  adminEmployeeSchema,
  adminLoginResultSchema,
  type TAdminLoginForm,
} from "@/validation/adminLogin";
import {
  adminPaginationMetaSchema,
  adminProductIdSchema,
  adminProductListSchema,
  adminProductRowSchema,
} from "@/validation/adminProduct";
import {
  productFormSchema,
  productUpdateFormSchema,
} from "@/validation/adminProductForm";
import { adminProductStatusSchema } from "@/validation/adminProductStatus";

const validationError = (): Promise<{ error: IApiError }> =>
  Promise.resolve({ error: { status: 400, message: "", code: "VALIDATION_ERROR" } });

export const dashboardApi = createApi({
  reducerPath: "adminApi",
  baseQuery: fakeBaseQuery<IApiError>(),
  tagTypes: ["AdminSession", "AdminProducts"],
  endpoints: (build) => ({
    loginEmployee: build.mutation<IUnwrapped<IAdminLoginResult>, TAdminLoginForm>({
      queryFn: (body) =>
        requestAdmin({
          url: "/api/session",
          method: "POST",
          body,
          schema: adminLoginResultSchema,
        }),
      invalidatesTags: ["AdminSession", "AdminProducts"],
    }),
    getEmployeeSession: build.query<IUnwrapped<IEmployee>, void>({
      queryFn: () =>
        requestAdmin({
          url: "/api/session",
          method: "GET",
          schema: adminEmployeeSchema,
        }),
      providesTags: ["AdminSession"],
    }),
    logoutEmployee: build.mutation<IUnwrapped<null>, void>({
      queryFn: () =>
        requestAdmin({
          url: "/api/session",
          method: "DELETE",
          schema: adminEmptyResultSchema,
        }),
      invalidatesTags: ["AdminSession", "AdminProducts"],
    }),
    getAdminProducts: build.query<IUnwrapped<IProductRow[]>, IAdminProductListArgs>({
      queryFn: (args) =>
        requestAdmin({
          url: adminProductListUrl(args),
          method: "GET",
          schema: adminProductListSchema,
          metaSchema: adminPaginationMetaSchema,
        }),
      providesTags: ["AdminProducts"],
    }),
    getAdminProductById: build.query<IUnwrapped<IProductRow>, IProductByIdArgs>({
      queryFn: ({ id }) => {
        const parsedId = adminProductIdSchema.safeParse(id);
        if (!parsedId.success) return validationError();
        return requestAdmin({
          url: adminProductUrl(parsedId.data),
          method: "GET",
          schema: adminProductRowSchema,
        });
      },
      providesTags: (_result, _error, arg) => [{ type: "AdminProducts", id: arg.id }],
    }),
    createProduct: build.mutation<IUnwrapped<IProductRow>, ICreateProductPayload>({
      queryFn: (body) => {
        const parsed = productFormSchema.safeParse(body);
        if (!parsed.success) return validationError();
        return requestAdmin({
          url: "/api/admin/products",
          method: "POST",
          body: parsed.data,
          schema: adminProductRowSchema,
        });
      },
      invalidatesTags: ["AdminProducts"],
    }),
    updateProduct: build.mutation<IUnwrapped<IProductRow>, IUpdateProductRequest>({
      queryFn: ({ id, body }) => {
        const parsedId = adminProductIdSchema.safeParse(id);
        const parsedBody = productUpdateFormSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return validationError();
        return requestAdmin({
          url: adminProductUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminProductRowSchema,
        });
      },
      invalidatesTags: ["AdminProducts"],
    }),
    updateProductStatus: build.mutation<IUnwrapped<IProductRow>, IProductStatusChangeRequest>({
      queryFn: ({ id, body }) => {
        const parsedId = adminProductIdSchema.safeParse(id);
        const parsedBody = adminProductStatusSchema.safeParse(body);
        if (!parsedId.success || !parsedBody.success) return validationError();
        return requestAdmin({
          url: adminProductUrl(parsedId.data),
          method: "PATCH",
          body: parsedBody.data,
          schema: adminProductRowSchema,
        });
      },
      invalidatesTags: ["AdminProducts"],
    }),
  }),
});

export default dashboardApi.reducer;

export const {
  useCreateProductMutation,
  useGetAdminProductByIdQuery,
  useGetAdminProductsQuery,
  useGetEmployeeSessionQuery,
  useLoginEmployeeMutation,
  useLogoutEmployeeMutation,
  useUpdateProductMutation,
  useUpdateProductStatusMutation,
} = dashboardApi;
