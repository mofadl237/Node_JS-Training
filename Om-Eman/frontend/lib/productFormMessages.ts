import type { FieldError } from "react-hook-form";

const VALIDATION_KEY_PREFIX = "dashboard.";

export const resolveProductFieldKey = (error: FieldError | undefined): string => {
  const message = error?.message;
  return message?.startsWith(VALIDATION_KEY_PREFIX)
    ? message
    : "dashboard.errors.validation";
};
