import type { IApiError } from "@/interface";

export const dashboardValidationError = (): Promise<{ error: IApiError }> =>
  Promise.resolve({ error: { status: 400, message: "", code: "VALIDATION_ERROR" } });
