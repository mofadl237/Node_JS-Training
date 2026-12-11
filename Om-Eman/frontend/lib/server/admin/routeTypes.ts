import type { ZodType } from "zod";
import type { IAdminProxyTarget, TAdminProxyMethod } from "@/interface";

export interface IAdminProxyRoute {
  method: TAdminProxyMethod;
  segments: readonly string[];
  parseQuery: (params: URLSearchParams) => URLSearchParams | null;
  parseBody?: (body: unknown, segments: readonly string[]) => unknown | null;
  idSchema?: ZodType<string>;
}

export type TAdminProxyResolution =
  | { ok: true; target: IAdminProxyTarget }
  | { ok: false; status: number; code: string };

export type TQueryValue = string | number | boolean | undefined;

export const parseEmptyQuery = (params: URLSearchParams): URLSearchParams | null =>
  params.size === 0 ? new URLSearchParams() : null;

export const buildQuery = (values: Readonly<Record<string, TQueryValue>>): URLSearchParams => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined) params.set(key, String(value));
  }
  return params;
};

export const matchesSegments = (
  segments: string[],
  expected: readonly string[],
): boolean =>
  segments.length === expected.length &&
  expected.every((part, index) => part.startsWith(":") || part === segments[index]);

export const routeFailure: TAdminProxyResolution = {
  ok: false,
  status: 404,
  code: "ROUTE_NOT_ALLOWED",
};

export const validationFailure: TAdminProxyResolution = {
  ok: false,
  status: 400,
  code: "VALIDATION_ERROR",
};
