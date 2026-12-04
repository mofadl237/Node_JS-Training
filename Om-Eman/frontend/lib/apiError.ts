import type { IApiError } from "@/interface/api";

export const isApiError = (error: unknown): error is IApiError =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  "status" in error &&
  typeof error.code === "string" &&
  typeof error.status === "number";
