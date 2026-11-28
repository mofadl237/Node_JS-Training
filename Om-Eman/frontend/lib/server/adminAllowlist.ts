import type { IAdminProxyTarget, TAdminProxyMethod } from "@/interface";
import {
  adminProductIdSchema,
  adminProductQuerySchema,
} from "@/validation/adminProduct";
import {
  productFormSchema,
  productUpdateFormSchema,
} from "@/validation/adminProductForm";
import { adminProductStatusSchema } from "@/validation/adminProductStatus";

export type TAdminProxyResolution =
  | { ok: true; target: IAdminProxyTarget }
  | { ok: false; status: number; code: string };

interface IAdminProxyRoute {
  method: TAdminProxyMethod;
  segments: readonly string[];
  parseQuery: (params: URLSearchParams) => URLSearchParams | null;
  parseBody?: (body: unknown) => unknown | null;
}

const parseEmptyQuery = (params: URLSearchParams): URLSearchParams | null =>
  params.size === 0 ? new URLSearchParams() : null;

const parseProductQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminProductQuerySchema.safeParse(Object.fromEntries(params.entries()));
  if (!parsed.success) return null;

  const allowed = new URLSearchParams();
  for (const [key, value] of Object.entries(parsed.data)) {
    if (value !== undefined) allowed.set(key, String(value));
  }
  return allowed;
};

const parseProductBody = (body: unknown): unknown | null => {
  const parsed = productFormSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseProductStatusBody = (body: unknown): unknown | null => {
  const parsed = adminProductStatusSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseProductUpdateBody = (body: unknown): unknown | null => {
  const statusBody = parseProductStatusBody(body);
  if (statusBody !== null) return statusBody;
  const parsed = productUpdateFormSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const routes: readonly IAdminProxyRoute[] = [
  { method: "GET", segments: ["auth", "me"], parseQuery: parseEmptyQuery },
  { method: "GET", segments: ["products"], parseQuery: parseProductQuery },
  { method: "GET", segments: ["products", ":id"], parseQuery: parseEmptyQuery },
  {
    method: "POST",
    segments: ["products"],
    parseQuery: parseEmptyQuery,
    parseBody: parseProductBody,
  },
  {
    method: "PATCH",
    segments: ["products", ":id"],
    parseQuery: parseEmptyQuery,
    parseBody: parseProductUpdateBody,
  },
];

const matchesSegments = (segments: string[], expected: readonly string[]): boolean =>
  segments.length === expected.length &&
  expected.every((part, index) => part.startsWith(":") || part === segments[index]);

const routeFailure: TAdminProxyResolution = {
  ok: false,
  status: 404,
  code: "ROUTE_NOT_ALLOWED",
};

const validationFailure: TAdminProxyResolution = {
  ok: false,
  status: 400,
  code: "VALIDATION_ERROR",
};

export const resolveAdminProxyTarget = (
  method: string,
  segments: string[],
  params: URLSearchParams,
  body?: unknown,
): TAdminProxyResolution => {
  const route = routes.find(
    (candidate) => candidate.method === method && matchesSegments(segments, candidate.segments),
  );
  if (!route) return routeFailure;

  const query = route.parseQuery(params);
  if (!query) return routeFailure;

  let parsedBody: unknown;
  if (route.parseBody) {
    const result = route.parseBody(body);
    if (result === null) return validationFailure;
    parsedBody = result;
  }

  let pathSegments: readonly string[] = route.segments;
  if (route.segments.some((part) => part.startsWith(":"))) {
    const id = adminProductIdSchema.safeParse(segments[1]);
    if (!id.success) return validationFailure;
    pathSegments = ["products", encodeURIComponent(id.data)];
  }

  const suffix = query.toString();
  const path = `/${pathSegments.join("/")}${suffix ? `?${suffix}` : ""}`;
  return {
    ok: true,
    target: {
      path,
      method: route.method,
      ...(route.parseBody ? { body: parsedBody } : {}),
    },
  };
};
