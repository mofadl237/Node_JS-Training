import type { NextRequest } from "next/server";
import { resolveAdminProxyTarget } from "@/lib/server/admin/resolveTarget";
import { readAdminJsonBody } from "@/lib/server/adminBody";
import { adminFetch } from "@/lib/server/adminFetch";
import { isSameOriginAdminWrite } from "@/lib/server/adminOrigin";
import { adminErrorResponse } from "@/lib/server/adminResponse";
import {
  adminProxyDeletedResponse,
  adminProxyResultResponse,
} from "@/lib/server/admin/proxyResponse";
import {
  adminDeleteResponseSchema,
  adminReadTarget,
  adminWriteTarget,
} from "@/lib/server/admin/proxyTargets";
import {
  captureAdminWriteRevalidationState,
  revalidateAdminWrite,
} from "@/lib/server/adminWriteRevalidation";

interface IContext {
  params: Promise<{ path: string[] }>;
}

type TWriteMethod = "POST" | "PUT" | "PATCH";

export const GET = async (request: NextRequest, context: IContext): Promise<Response> => {
  const { path } = await context.params;
  const resolution = resolveAdminProxyTarget("GET", path, request.nextUrl.searchParams);
  if (!resolution.ok) return adminErrorResponse(resolution.status, resolution.code);

  const target = resolution.target;
  const targetSchema = adminReadTarget(target.path);
  if (!targetSchema) return adminErrorResponse(500, "ROUTE_NOT_ALLOWED");
  const result = await adminFetch(target.path, targetSchema.schema, targetSchema.metaSchema);
  return adminProxyResultResponse(result, target.path, true);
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
  const targetSchema = adminWriteTarget(target.path);
  if (!targetSchema) return adminErrorResponse(500, "ROUTE_NOT_ALLOWED");
  const state = await captureAdminWriteRevalidationState(method, target.path);
  const options = {
    method: target.method,
    ...(target.body !== undefined ? { body: target.body } : {}),
  };
  const result = await adminFetch(target.path, targetSchema.schema, undefined, options);
  await revalidateAdminWrite(result, target.path, state);

  return adminProxyResultResponse(
    result,
    target.path,
    target.path.startsWith("/uploads/sign"),
  );
};

export const POST = (request: NextRequest, context: IContext): Promise<Response> =>
  handleWrite(request, context, "POST");

export const PUT = (request: NextRequest, context: IContext): Promise<Response> =>
  handleWrite(request, context, "PUT");

export const PATCH = (request: NextRequest, context: IContext): Promise<Response> =>
  handleWrite(request, context, "PATCH");

export const DELETE = async (request: NextRequest, context: IContext): Promise<Response> => {
  const { path } = await context.params;
  const deletableResources = new Set([
    "products",
    "product-packages",
    "product-images",
    "promotions",
    "coupons",
    "shipping-tariffs",
  ]);
  const isDeletable = path.length === 2 && deletableResources.has(path[0] ?? "");
  if (!isDeletable) return adminErrorResponse(405, "ROUTE_NOT_ALLOWED");
  if (!isSameOriginAdminWrite(request)) return adminErrorResponse(403, "FORBIDDEN");

  const resolution = resolveAdminProxyTarget(
    "DELETE",
    path,
    request.nextUrl.searchParams,
  );
  if (!resolution.ok) return adminErrorResponse(resolution.status, resolution.code);

  const target = resolution.target;
  const state = await captureAdminWriteRevalidationState("DELETE", target.path);
  const result = await adminFetch(
    target.path,
    adminDeleteResponseSchema,
    undefined,
    { method: "DELETE" },
  );
  await revalidateAdminWrite(result, target.path, state);
  if (!result.ok && result.code === "CATALOG_IN_BUNDLE" && result.message) {
    return Response.json({ success: false, code: result.code, message: result.message.slice(0, 200) }, { status: 409 });
  }
  return adminProxyDeletedResponse(result, target.path);
};
