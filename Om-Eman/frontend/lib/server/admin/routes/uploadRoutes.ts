import { adminUploadSignSchema } from "@/validation/adminUploadSign";
import type { IAdminProxyRoute } from "../routeTypes";
import { parseEmptyQuery } from "../routeTypes";

const parseUploadSignBody = (body: unknown): unknown | null => {
  const parsed = adminUploadSignSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const uploadRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "POST",
    segments: ["uploads", "sign"],
    parseQuery: parseEmptyQuery,
    parseBody: parseUploadSignBody,
  },
];
