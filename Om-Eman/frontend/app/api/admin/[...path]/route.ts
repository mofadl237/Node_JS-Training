import type { NextRequest } from "next/server";
import { resolveAdminProxyTarget } from "@/lib/server/adminAllowlist";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { isSameOriginAdminWrite } from "@/lib/server/adminOrigin";
import { adminErrorResponse, adminSuccessResponse } from "@/lib/server/adminResponse";
import { clearAdminSession } from "@/lib/server/adminSession";
import { adminEmployeeSchema } from "@/validation/adminLogin";
import {
  adminPaginationMetaSchema,
  adminProductListSchema,
  adminProductRowSchema,
} from "@/validation/adminProduct";

interface IContext {
  params: Promise<{ path: string[] }>;
}

type TWriteMethod = "POST" | "PATCH";

const readJsonBody = async (request: NextRequest): Promise<unknown> => {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) return undefined;
  try {
    return await request.json();
  } catch {
    return undefined;
  }
};

const failureResponse = async <T>(result: TAdminResult<T>): Promise<Response> => {
  if (!result.ok) {
    if (result.unauthenticated || result.status === 401) await clearAdminSession();
    return adminErrorResponse(result.status, result.code);
  }
  return adminSuccessResponse(result.data, result.meta);
};

export const GET = async (request: NextRequest, context: IContext): Promise<Response> => {
  const { path } = await context.params;
  const resolution = resolveAdminProxyTarget("GET", path, request.nextUrl.searchParams);
  if (!resolution.ok) return adminErrorResponse(resolution.status, resolution.code);

  const target = resolution.target;
  if (target.path.startsWith("/products/")) {
    return failureResponse(await adminFetch(target.path, adminProductRowSchema));
  }
  if (target.path.startsWith("/products")) {
    return failureResponse(
      await adminFetch(target.path, adminProductListSchema, adminPaginationMetaSchema),
    );
  }
  return failureResponse(await adminFetch(target.path, adminEmployeeSchema));
};

const handleWrite = async (
  request: NextRequest,
  context: IContext,
  method: TWriteMethod,
): Promise<Response> => {
  if (!isSameOriginAdminWrite(request)) return adminErrorResponse(403, "FORBIDDEN");

  const body = await readJsonBody(request);
  const { path } = await context.params;
  const resolution = resolveAdminProxyTarget(method, path, request.nextUrl.searchParams, body);
  if (!resolution.ok) return adminErrorResponse(resolution.status, resolution.code);

  const target = resolution.target;
  return failureResponse(
    await adminFetch(target.path, adminProductRowSchema, undefined, {
      method: target.method,
      ...(target.body !== undefined ? { body: target.body } : {}),
    }),
  );
};

export const POST = (request: NextRequest, context: IContext): Promise<Response> =>
  handleWrite(request, context, "POST");

export const PATCH = (request: NextRequest, context: IContext): Promise<Response> =>
  handleWrite(request, context, "PATCH");
