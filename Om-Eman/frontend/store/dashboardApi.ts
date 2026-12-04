import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  IAdminLoginResult,
  IApiError,
  IEmployee,
  IUnwrapped,
} from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import {
  adminEmptyResultSchema,
  adminEmployeeSchema,
  adminLoginResultSchema,
  type TAdminLoginForm,
} from "@/validation/adminLogin";
import {
  ADMIN_API_TAG_TYPES,
  dashboardProductEndpoints,
} from "./dashboardProductEndpoints";

export const dashboardApi = createApi({
  reducerPath: "adminApi",
  baseQuery: fakeBaseQuery<IApiError>(),
  tagTypes: ADMIN_API_TAG_TYPES,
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
    ...dashboardProductEndpoints(build),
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
