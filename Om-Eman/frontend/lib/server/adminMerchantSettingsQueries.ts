import "server-only";
import type { IMerchantSettingState } from "@/interface";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { adminMerchantSettingListSchema, adminMerchantSettingStateSchema } from "@/validation/adminMerchantSettings";

export const getAdminMerchantSettings = (): Promise<TAdminResult<IMerchantSettingState[]>> =>
  adminFetch<IMerchantSettingState[]>("merchant-settings", adminMerchantSettingListSchema);

export const getAdminOnlinePaymentDestinations = (): Promise<TAdminResult<IMerchantSettingState>> =>
  adminFetch("merchant-settings/ONLINE_PAYMENT_DESTINATIONS", adminMerchantSettingStateSchema);
