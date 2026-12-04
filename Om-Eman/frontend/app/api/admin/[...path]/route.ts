import type { NextRequest } from "next/server";
import { readAdminJsonBody } from "@/lib/server/adminBody";
import { resolveAdminProxyTarget } from "@/lib/server/admin/resolveTarget";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import { isSameOriginAdminWrite } from "@/lib/server/adminOrigin";
import {
  adminErrorResponse,
  adminSuccessResponse,
  normalizeAdminFailure,
} from "@/lib/server/adminResponse";
import { clearAdminSession } from "@/lib/server/adminSession";
import {
  captureAdminWriteRevalidationState,
  revalidateAdminWrite,
} from "@/lib/server/adminWriteRevalidation";
import { adminCategoryListSchema } from "@/validation/adminCategory";
import { adminEmployeeSchema } from "@/validation/adminLogin";
import {
  adminPaginationMetaSchema,
  adminProductListSchema,
  adminProductRowSchema,
} from "@/validation/adminProduct";
import { adminPackageListSchema, adminPackageRowSchema } from "@/validation/adminPackage";

interface IContext {
  params: Promise<{ path: string[] }>;
}

type TWriteMethod = "POST" | "PATCH";

const failureResponse = async (
  result: TAdminResult<unknown>,
  path?: string,
): Promise<Response> => {
  if (!result.ok) {
    if (result.unauthenticated || result.status === 401) await clearAdminSession();
    const normalized = normalizeAdminFailure({
      status: result.status,
      code: result.code,
      message: result.message,
      path,
    });
    return adminErrorResponse(normalized.status, normalized.code, normalized.field);
  }
  return adminSuccessResponse(result.data, result.meta);
};

export const GET = async (request: NextRequest, context: IContext): Promise<Response> => {
  const { path } = await context.params;
  const resolution = resolveAdminProxyTarget("GET", path, request.nextUrl.searchParams);
  if (!resolution.ok) return adminErrorResponse(resolution.status, resolution.code);

  const target = resolution.target;
  if (target.path.startsWith("/product-packages/")) {
    return failureResponse(await adminFetch(target.path, adminPackageRowSchema), target.path);
  }
  if (target.path.startsWith("/product-packages")) {
    return failureResponse(
      await adminFetch(
        target.path,
        adminPackageListSchema,
        adminPaginationMetaSchema,
      ),
      target.path,
    );
  }
  if (target.path.startsWith("/categories")) {
    return failureResponse(await adminFetch(target.path, adminCategoryListSchema), target.path);
  }
  if (target.path.startsWith("/products/")) {
    return failureResponse(await adminFetch(target.path, adminProductRowSchema), target.path);
  }
  if (target.path.startsWith("/products")) {
    return failureResponse(
      await adminFetch(target.path, adminProductListSchema, adminPaginationMetaSchema),
      target.path,
    );
  }
  return failureResponse(await adminFetch(target.path, adminEmployeeSchema), target.path);
};

const handleWrite = async (
  request: NextRequest,
  context: IContext,
  method: TWriteMethod,
): Promise<Response> => {
  if (!isSameOriginAdminWrite(request)) return adminErrorResponse(403, "FORBIDDEN");

  const body = await readAdminJsonBody(request);
  if (!body.ok) return adminErrorResponse(body.status, body.code);
  const { path } = await context.params;
  const resolution = resolveAdminProxyTarget(
    method,
    path,
    request.nextUrl.searchParams,
    body.body,
  );
  if (!resolution.ok) return adminErrorResponse(resolution.status, resolution.code);

  const target = resolution.target;
  const isPackageWrite = target.path.startsWith("/product-packages");
  const shouldRevalidate = isPackageWrite || target.path.startsWith("/products");
  const revalidationState = await captureAdminWriteRevalidationState(method, target.path);

  const options = {
    method: target.method,
    ...(target.body !== undefined ? { body: target.body } : {}),
  };
  const result = isPackageWrite
    ? await adminFetch(target.path, adminPackageRowSchema, undefined, options)
    : await adminFetch(target.path, adminProductRowSchema, undefined, options);

  await revalidateAdminWrite(result, shouldRevalidate, revalidationState);
  return failureResponse(result, target.path);
};

export const POST = (request: NextRequest, context: IContext): Promise<Response> =>
  handleWrite(request, context, "POST");

export const PATCH = (request: NextRequest, context: IContext): Promise<Response> =>
  handleWrite(request, context, "PATCH");

export const DELETE = (): Promise<Response> =>
  Promise.resolve(adminErrorResponse(405, "ROUTE_NOT_ALLOWED"));
