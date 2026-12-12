"use client";

import { useId } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { FormTextarea } from "@/components/Dashboard/Products/Form/FormTextarea";
import OrderActionFieldError from "./OrderActionFieldError";

interface IProps {
  label: string;
  field: UseFormRegisterReturn;
  maxLength: number;
  error?: string;
  isRequired?: boolean;
  isBusy: boolean;
}

const OrderActionTextField = ({ label, field, maxLength, error, isRequired, isBusy }: IProps) => {
  // 1- state
  const id = useId();

  // 3- render
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">{label}</label>
      <FormTextarea
        {...field}
        id={id}
        rows={3}
        maxLength={maxLength}
        required={isRequired}
        readOnly={isBusy}
        hasError={Boolean(error)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error ? <OrderActionFieldError id={`${id}-error`} error={error} /> : null}
    </div>
  );
};

export default OrderActionTextField;
