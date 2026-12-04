import type { NextRequest } from "next/server";
import { adminErrorResponse } from "@/lib/server/adminResponse";

interface IContext {
  params: Promise<{ rest: string[] }>;
}

const isMalformedProductId = (segments: string[]): boolean =>
  segments[0] === "admin" &&
  (segments.length === 1 || (segments[1] === "products" && segments.length <= 3));

const handler = async (_request: NextRequest, context: IContext): Promise<Response> => {
  const { rest } = await context.params;
  if (isMalformedProductId(rest)) return adminErrorResponse(400, "VALIDATION_ERROR");
  return adminErrorResponse(404, "ROUTE_NOT_ALLOWED");
};

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
