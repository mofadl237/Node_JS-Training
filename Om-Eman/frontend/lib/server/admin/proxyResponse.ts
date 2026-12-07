import type { TAdminResult } from "@/lib/server/adminFetch";
import {
  adminErrorResponse,
  adminSuccessResponse,
  normalizeAdminFailure,
} from "@/lib/server/adminResponse";
import { clearAdminSession } from "@/lib/server/adminSession";

const withNoStore = <T extends Response>(response: T, noStore: boolean): T => {
  if (noStore) response.headers.set("Cache-Control", "no-store");
  return response;
};

const failureResponse = async (
  result: TAdminResult<unknown>,
  path: string,
  noStore: boolean,
): Promise<Response> => {
  if (result.ok) return withNoStore(adminSuccessResponse(result.data, result.meta), noStore);
  if (result.unauthenticated || result.status === 401) await clearAdminSession();
  const normalized = normalizeAdminFailure({
    status: result.status,
    code: result.code,
    message: result.message,
    path,
  });
  return withNoStore(
    adminErrorResponse(normalized.status, normalized.code, normalized.field),
    noStore,
  );
};

export const adminProxyResultResponse = async (
  result: TAdminResult<unknown>,
  path: string,
  noStore = false,
): Promise<Response> => failureResponse(result, path, noStore);

export const adminProxyDeletedResponse = async (
  result: TAdminResult<unknown>,
  path: string,
  noStore = false,
): Promise<Response> => {
  if (!result.ok) return failureResponse(result, path, noStore);
  return withNoStore(adminSuccessResponse(null), noStore);
};
