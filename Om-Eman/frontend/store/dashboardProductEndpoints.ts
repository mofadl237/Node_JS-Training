import { fakeBaseQuery, type EndpointBuilder } from "@reduxjs/toolkit/query";
import type {
  IApiError,
  ICreateProductPayload,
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
  adminPaginationMetaSchema,
  adminProductIdSchema,
  adminProductListSchema,
  adminProductRowSchema,
} from "@/validation/adminProduct";
import {
  productCreatePayloadSchema,
  productUpdateFormSchema,
} from "@/validation/adminProductForm";
import { adminProductStatusSchema } from "@/validation/adminProductStatus";

export const ADMIN_API_TAG_TYPES = [
  "AdminSession",
  "AdminStock",
  "AdminTeam",
  "AdminExpenses",
  "AdminProducts",
  "AdminPackages",
  "AdminImages",
  "AdminCategories",
  "AdminMerchantSettings",
  "AdminOrders",
  "AdminOrder",
  "AdminPayments",
  "AdminCarriers",
  "AdminShippingTariffs",
  "AdminShippingPricing",
  "AdminPromotions",
  "AdminCoupons",
] as const;

export type TAdminApiTag = (typeof ADMIN_API_TAG_TYPES)[number];

type TAdminEndpointBuilder = EndpointBuilder<
  ReturnType<typeof fakeBaseQuery<IApiError>>,
  TAdminApiTag,
  "adminApi"
>;

const validationError = (): Promise<{ error: IApiError }> =>
  Promise.resolve({ error: { status: 400, message: "", code: "VALIDATION_ERROR" } });

export const dashboardProductEndpoints = (build: TAdminEndpointBuilder) => ({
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
      const parsed = productCreatePayloadSchema.safeParse(body);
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
});
