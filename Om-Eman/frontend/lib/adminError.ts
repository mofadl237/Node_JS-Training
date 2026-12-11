import { isApiError } from "./apiError";

const ADMIN_ERROR_KEYS: Record<string, string> = {
  VALIDATION_ERROR: "dashboard.errors.validation",
  REQUEST_FAILED: "dashboard.errors.requestFailed",
  NETWORK_ERROR: "dashboard.errors.network",
  TIMEOUT: "dashboard.errors.timeout",
  INVALID_CREDENTIALS: "dashboard.errors.invalidCredentials",
  EMPLOYEE_DISABLED: "dashboard.errors.employeeDisabled",
  EMPLOYEE_NOT_FOUND: "dashboard.errors.employeeUnavailable",
  TOKEN_MISSING: "dashboard.errors.sessionMissing",
  TOKEN_INVALID: "dashboard.errors.sessionInvalid",
  TOKEN_EXPIRED: "dashboard.errors.sessionExpired",
  UNAUTHORIZED: "dashboard.errors.sessionInvalid",
  SESSION_INVALID: "dashboard.errors.sessionInvalid",
  TOO_MANY_REQUESTS: "dashboard.errors.rateLimited",
  RATE_LIMITED: "dashboard.errors.rateLimited",
  ROUTE_NOT_ALLOWED: "dashboard.errors.routeNotAllowed",
  FORBIDDEN: "dashboard.errors.forbidden",
  AUTH_REQUIRED: "dashboard.errors.authRequired",
  CONFLICT: "dashboard.errors.conflict",
  CONFLICT_SKU: "dashboard.errors.conflictSku",
  CONFLICT_BARCODE: "dashboard.errors.conflictBarcode",
  CHECK_VIOLATION: "dashboard.errors.checkViolation",
  NOT_FOUND: "dashboard.errors.notFound",
  PRODUCT_NOT_FOUND: "dashboard.errors.productNotFound",
  PACKAGE_NOT_FOUND: "dashboard.errors.packageNotFound",
  PRODUCTPACKAGE_NOT_FOUND: "dashboard.errors.packageNotFound",
  FOREIGN_KEY_ERROR: "dashboard.errors.foreignKey",
  VALUE_TOO_LONG: "dashboard.errors.valueTooLong",
  INVALID_RESPONSE: "dashboard.errors.invalidResponse",
  BODY_TOO_LARGE: "dashboard.errors.bodyTooLarge",
  UPLOAD_NOT_CONFIGURED: "dashboard.errors.uploadNotConfigured",
  UPLOADS_NOT_CONFIGURED: "dashboard.errors.uploadNotConfigured",
  REFERENCED_BY_OTHER_RECORDS: "dashboard.errors.referencedByOtherRecords",
  IMAGE_PRIMARY_CONFLICT: "dashboard.errors.imagePrimaryConflict",
  PRODUCT_IMAGE_PRIMARY_CONFLICT: "dashboard.errors.imagePrimaryConflict",
  IMAGE_NOT_FOUND: "dashboard.errors.imageNotFound",
  PRODUCT_IMAGE_NOT_FOUND: "dashboard.errors.imageNotFound",
  PRODUCTIMAGE_NOT_FOUND: "dashboard.errors.imageNotFound",
  SETTING_REFERENCE_NOT_FOUND: "dashboard.errors.settingReferenceNotFound",
  SETTING_KEY_MANAGED: "dashboard.errors.settingKeyManaged",
};

export const resolveAdminErrorKey = (
  error: unknown,
  fallback = "dashboard.errors.unexpected",
): string => {
  if (!isApiError(error)) return fallback;
  if (error.code === "TIMEOUT") return "dashboard.errors.timeout";
  if (error.status === 0) return "dashboard.errors.network";
  return ADMIN_ERROR_KEYS[error.code] ?? fallback;
};
