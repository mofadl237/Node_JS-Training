import { resolveAdminErrorKey } from "./adminError";
import { isApiError } from "./apiError";

export const describeOrderMutationError = (error: unknown) => ({
  key: resolveAdminErrorKey(error),
  shouldRefresh: isApiError(error) && error.status === 409,
});
