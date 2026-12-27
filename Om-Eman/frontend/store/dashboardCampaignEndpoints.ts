import type { IUnwrapped } from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { campaignSummarySchema, campaignSchema, type TCampaign, type TCampaignSummary } from "@/validation/adminCampaign";
import { entrySchema } from "@/validation/adminOperations";
import { dashboardApi } from "./dashboardApi";

const url = "/api/admin/operations/campaigns";
const api = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    getCampaigns: build.query<IUnwrapped<TCampaignSummary>, void>({
      queryFn: () => requestAdmin({ method: "GET", url, schema: campaignSummarySchema }), keepUnusedDataFor: 0,
    }),
    sendCampaign: build.mutation<IUnwrapped<{ id: string }>, TCampaign>({
      queryFn: (value) => {
        const parsed = campaignSchema.safeParse(value);
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({ method: "POST", url, body: parsed.data, schema: entrySchema });
      },
    }),
  }),
});

export const { useGetCampaignsQuery, useSendCampaignMutation } = api;
