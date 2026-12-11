import { adminMerchantSettingKeySchema } from "@/validation/adminMerchantSettings";
import { merchantPutBodySchema } from "@/validation/adminMerchantSettingsPayload";
import type { IAdminProxyRoute } from "../routeTypes";
import { parseEmptyQuery } from "../routeTypes";

// Only OWNER/ADMIN reach the backend routes (it enforces roles); the proxy
// still validates the setting key and the whole body before forwarding.
const parsePutBody = (body: unknown, segments: readonly string[]): unknown | null => {
  const key = adminMerchantSettingKeySchema.safeParse(segments[1]);
  if (!key.success) return null;
  const parsed = merchantPutBodySchema(key.data).safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const merchantSettingsRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "GET",
    segments: ["merchant-settings"],
    parseQuery: parseEmptyQuery,
  },
  {
    method: "GET",
    segments: ["merchant-settings", ":key"],
    parseQuery: parseEmptyQuery,
    idSchema: adminMerchantSettingKeySchema,
  },
  {
    method: "PUT",
    segments: ["merchant-settings", ":key"],
    parseQuery: parseEmptyQuery,
    parseBody: parsePutBody,
    idSchema: adminMerchantSettingKeySchema,
  },
];
