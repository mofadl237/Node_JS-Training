import type { FieldError } from "react-hook-form";

export const resolvePackageFieldKey = (error: FieldError | undefined): string => {
  const message = error?.message;
  return typeof message === "string" && message.startsWith("dashboard.")
    ? message
    : "dashboard.errors.validation";
};
