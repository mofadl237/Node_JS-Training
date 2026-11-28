"use client";

import { forwardRef } from "react";
import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { FORM_CONTROL_INTERACTION_CLASS, TEXTAREA_CLASS } from "./formControlClass";

export interface IFormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const FormTextarea = forwardRef<HTMLTextAreaElement, IFormTextareaProps>(
  ({ className, hasError, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        TEXTAREA_CLASS,
        FORM_CONTROL_INTERACTION_CLASS,
        hasError ? "border-danger focus:outline-danger" : "",
        className,
      )}
      {...props}
    />
  ),
);

FormTextarea.displayName = "FormTextarea";
