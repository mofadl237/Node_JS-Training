"use client";

import { forwardRef } from "react";
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { FORM_CONTROL_INTERACTION_CLASS, SELECT_CLASS } from "./formControlClass";

export interface IFormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const FormSelect = forwardRef<HTMLSelectElement, IFormSelectProps>(
  ({ className, hasError, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        SELECT_CLASS,
        FORM_CONTROL_INTERACTION_CLASS,
        hasError ? "border-danger focus:outline-danger" : "",
        className,
      )}
      {...props}
    />
  ),
);

FormSelect.displayName = "FormSelect";
