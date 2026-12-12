import type { IAdminProxyTarget } from "@/interface";
import { adminRoutes } from "./routeTable";
import {
  matchesSegments,
  routeFailure,
  validationFailure,
  type TAdminProxyResolution,
} from "./routeTypes";

export const resolveAdminProxyTarget = (
  method: string,
  segments: string[],
  params: URLSearchParams,
  body?: unknown,
): TAdminProxyResolution => {
  const methodRoutes = adminRoutes.filter((candidate) => candidate.method === method);
  const route = methodRoutes.find((candidate) => matchesSegments(segments, candidate.segments));

  if (!route) {
    const hasExtraSegments = methodRoutes.some(
      (candidate) =>
        candidate.segments[0] === segments[0] && segments.length > candidate.segments.length,
    );
    return hasExtraSegments ? validationFailure : routeFailure;
  }

  const query = route.parseQuery(params);
  if (!query) return validationFailure;

  let parsedBody: unknown;
  if (route.parseBody) {
    const result = route.parseBody(body, segments);
    if (result === null) return validationFailure;
    parsedBody = result;
  }

  let pathSegments: readonly string[] = route.segments;
  if (route.idSchema) {
    const idIndex = route.segments.findIndex((part) => part.startsWith(":"));
    const parsedId = route.idSchema.safeParse(segments[idIndex]);
    if (!parsedId.success) return validationFailure;
    pathSegments = route.segments.map((part) =>
      part.startsWith(":") ? encodeURIComponent(parsedId.data) : part,
    );
  }

  const suffix = query.toString();
  const path = `/${pathSegments.join("/")}${suffix ? `?${suffix}` : ""}`;
  const target: IAdminProxyTarget = {
    path,
    method: route.method,
    ...(route.parseBody ? { body: parsedBody } : {}),
  };
  return { ok: true, target };
};
