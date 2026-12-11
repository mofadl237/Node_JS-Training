import type {
  IMerchantSettingPutRequest,
  IMerchantSettingWriteResult,
  IUnwrapped,
} from "@/interface";
import { requestAdmin } from "@/lib/adminClientFetch";
import { dashboardValidationError } from "@/lib/dashboardApiError";
import { adminMerchantSettingWriteResultSchema } from "@/validation/adminMerchantSettings";
import { merchantPutBodySchema } from "@/validation/adminMerchantSettingsPayload";
import { dashboardApi } from "./dashboardApi";

const dashboardMerchantSettingsApi = dashboardApi.injectEndpoints({
  endpoints: (build) => ({
    putMerchantSetting: build.mutation<
      IUnwrapped<IMerchantSettingWriteResult>,
      IMerchantSettingPutRequest
    >({
      queryFn: ({ key, value, reason }) => {
        const parsed = merchantPutBodySchema(key).safeParse({ value, reason });
        if (!parsed.success) return dashboardValidationError();
        return requestAdmin({
          url: `/api/admin/merchant-settings/${key}`,
          method: "PUT",
          body: parsed.data,
          schema: adminMerchantSettingWriteResultSchema,
        });
      },
      invalidatesTags: ["AdminMerchantSettings"],
    }),
  }),
});

export const { usePutMerchantSettingMutation } = dashboardMerchantSettingsApi;
