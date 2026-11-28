"use client";

import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { CHECKBOX_CLASS, FORM_CONTROL_INTERACTION_CLASS } from "./formControlClass";

export interface IFormCheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const FormCheckbox = forwardRef<HTMLInputElement, IFormCheckboxProps>(
  ({ className, hasError, ...props }, ref) => (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        CHECKBOX_CLASS,
        FORM_CONTROL_INTERACTION_CLASS,
        hasError ? "border-danger" : "",
        className,
      )}
      {...props}
    />
  ),
);

FormCheckbox.displayName = "FormCheckbox";
