import { baseApi, unwrapEnvelope } from "./baseApi";
import type { IApiSuccess } from "@/interface/api";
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
    getCheckoutQuote: build.mutation<ICheckoutQuote, ICheckoutQuotePayload>({
      query: (payload) => ({
        url: "/store/checkout/quote",
        method: "POST",
        body: checkoutQuoteSchema.parse(payload),
      }),
      transformResponse: (response: IApiSuccess<ICheckoutQuote>) =>
        checkoutQuoteResultSchema.parse(unwrapEnvelope(response).data),
    }),
    placeOrder: build.mutation<ICheckoutResult, IGuestCheckoutPayload>({
      query: (payload) => ({
        url: "/store/checkout",
        method: "POST",
        body: guestCheckoutSchema.parse(payload),
      }),
      transformResponse: (response: IApiSuccess<ICheckoutResult>) =>
        checkoutResultSchema.parse(unwrapEnvelope(response).data),
      invalidatesTags: [{ type: "Cart", id: "CURRENT" }],
    }),
  }),
  overrideExisting: false,
});

export const { useGetCheckoutQuoteMutation, usePlaceOrderMutation } = checkoutApi;
