import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

// react-hook-form resolver that validates the *payload* built from the form
// values with the shared payload schema. Issue paths use the form field names.
export const createPayloadResolver =
  <T extends FieldValues>(
    toCandidate: (values: T) => Record<string, unknown>,
    schema: z.ZodType,
  ): Resolver<T> =>
  (values) => {
    const result = schema.safeParse(toCandidate(values));
    if (result.success) return { values, errors: {} };

    const errors: Record<string, { type: string; message: string }> = {};
    for (const issue of result.error.issues) {
      const field = String(issue.path[0] ?? "root");
      if (!errors[field]) errors[field] = { type: "validation", message: issue.message };
    }
    return { values: {}, errors: errors as FieldErrors<T> };
  };
