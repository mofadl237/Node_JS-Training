import { z } from "zod";
import type { IApiSuccess } from "@/interface/api";
import { baseApi } from "./baseApi";

const resultSchema = z.object({ marketingConsent: z.boolean() });
const transformResponse = (response: IApiSuccess<unknown>) => resultSchema.parse(response.data).marketingConsent;

const offers = baseApi.injectEndpoints({
  endpoints: (build) => ({
    setOfferPreference: build.mutation<boolean, boolean>({
      query: (enabled) => ({ url: "/store/auth/offers", method: "PATCH", body: { enabled } }), transformResponse,
    }),
    unsubscribeOffers: build.mutation<boolean, string>({
      query: (code) => ({ url: "/store/auth/unsubscribe", method: "POST", body: { code: z.uuid().parse(code) } }), transformResponse,
    }),
  }),
});

export const { useSetOfferPreferenceMutation, useUnsubscribeOffersMutation } = offers;
