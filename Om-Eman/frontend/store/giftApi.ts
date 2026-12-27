import type { IApiSuccess } from "@/interface/api";
import { giftSchema, type TGift } from "@/validation/gift";
import { baseApi } from "./baseApi";

const giftApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getGift: build.query<TGift, string>({
      query: (code) => ({ url: "/store/gift", method: "POST", body: { code }, cache: "no-store" }),
      transformResponse: (response: IApiSuccess<unknown>) => giftSchema.parse(response.data),
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetGiftQuery } = giftApi;
