import { baseApi, unwrapEnvelope } from "./baseApi";
import { checkoutAddressesSchema, type TSavedAddress } from "@/validation/checkoutAddresses";
import type { IApiSuccess } from "@/interface/api";
import type { TLocale } from "@/lib/locale";
import type {
  ICheckoutQuote,
  ICheckoutQuotePayload,
  ICheckoutResult,
  IGuestCheckoutPayload,
} from "@/interface";
import {
  checkoutQuoteResultSchema,
  checkoutQuoteSchema,
  checkoutResultSchema,
  guestCheckoutSchema,
} from "@/validation/checkout";

export const checkoutApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    checkoutAddresses: build.query<TSavedAddress[], string>({
      query: () => ({ url: "/store/auth/checkout-addresses", cache: "no-store" }),
      transformResponse: (response: IApiSuccess<unknown>) => checkoutAddressesSchema.parse(unwrapEnvelope(response).data),
      keepUnusedDataFor: 0,
    }),
    getCheckoutQuote: build.mutation<ICheckoutQuote, ICheckoutQuotePayload>({
      query: (payload) => ({
        url: "/store/checkout/quote",
        method: "POST",
        body: checkoutQuoteSchema.parse(payload),
      }),
      transformResponse: (response: IApiSuccess<ICheckoutQuote>) =>
        checkoutQuoteResultSchema.parse(unwrapEnvelope(response).data),
    }),
    placeOrder: build.mutation<ICheckoutResult, IGuestCheckoutPayload & { locale?: TLocale }>({
      query: ({ locale, ...payload }) => ({
        url: "/store/checkout",
        method: "POST",
        headers: { "Accept-Language": locale ?? "ar" },
        body: guestCheckoutSchema.parse(payload),
      }),
      transformResponse: (response: IApiSuccess<ICheckoutResult>) =>
        checkoutResultSchema.parse(unwrapEnvelope(response).data),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),
  }),
  overrideExisting: false,
});

export const { useGetCheckoutQuoteMutation, usePlaceOrderMutation, useCheckoutAddressesQuery } = checkoutApi;
