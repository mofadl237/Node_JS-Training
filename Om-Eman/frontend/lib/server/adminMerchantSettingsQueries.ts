import "server-only";
import type { IMerchantSettingState } from "@/interface";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { adminMerchantSettingListSchema } from "@/validation/adminMerchantSettings";

export const getAdminMerchantSettings = (): Promise<TAdminResult<IMerchantSettingState[]>> =>
  adminFetch<IMerchantSettingState[]>("merchant-settings", adminMerchantSettingListSchema);
