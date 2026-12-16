import type { IEgyptLocationsPayload } from "@/interface";
import { egyptLocationsEnvelopeSchema } from "@/validation/egyptAddress";
import { baseApi } from "./baseApi";

export const egyptLocationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getEgyptLocations: build.query<IEgyptLocationsPayload, void>({
      query: () => "/store/locations",
      providesTags: ["EgyptLocations"],
      transformResponse: (response: unknown): IEgyptLocationsPayload =>
        egyptLocationsEnvelopeSchema.parse(response).data,
    }),
  }),
});

export const { useGetEgyptLocationsQuery } = egyptLocationsApi;
