import type { IAdminProxyRoute } from "../routeTypes";
import { parseEmptyQuery } from "../routeTypes";

export const authRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "GET",
    segments: ["auth", "me"],
    parseQuery: parseEmptyQuery,
  },
];
