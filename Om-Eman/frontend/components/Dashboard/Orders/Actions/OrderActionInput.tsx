"use client";

import { useId, type ComponentProps } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import OrderActionFieldError from "./OrderActionFieldError";

interface IProps extends Pick<ComponentProps<typeof Input>, "inputMode" | "maxLength" | "dir" | "required" | "readOnly"> {
  label: string;
  field: UseFormRegisterReturn;
  error?: string;
  hint?: string;
}

const OrderActionInput = ({ label, field, error, hint, ...inputProps }: IProps) => {
  // 1- state
  const id = useId();
  const descriptions = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  // 3- render
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">{label}</label>
      <Input {...inputProps} {...field} id={id} className="w-full" hasError={Boolean(error)}
        aria-invalid={Boolean(error)} aria-describedby={descriptions || undefined} />
      {hint ? <p id={`${id}-hint`} className="text-xs text-ink-soft">{hint}</p> : null}
      {error ? <OrderActionFieldError id={`${id}-error`} error={error} /> : null}
    </div>
  );
};

export default OrderActionInput;
