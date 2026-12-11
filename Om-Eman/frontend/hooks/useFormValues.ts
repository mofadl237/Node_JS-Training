"use client";

import { useWatch, type Control, type FieldValues } from "react-hook-form";

// useWatch returns a deep-partial snapshot; every field has a default in the
// form, so overlaying the snapshot on the defaults always yields a full object.
export const useFormValues = <T extends FieldValues>(control: Control<T>, defaults: T): T => {
  const watched = useWatch({ control });
  return { ...defaults, ...watched } as T;
};
