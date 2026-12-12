"use client";

import { useId } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Input } from "@/components/ui/Input";

interface IProps {
  label: string;
  field: UseFormRegisterReturn;
  error?: string;
  isDisabled: boolean;
  ltr?: boolean;
}

const PaymentDestinationField = ({ label, field, error, isDisabled, ltr }: IProps) => {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <Input {...field} id={id} className="w-full" dir={ltr ? "ltr" : undefined} disabled={isDisabled}
        hasError={Boolean(error)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error ? <p id={`${id}-error`} className="text-sm text-danger">{error}</p> : null}
    </div>
  );
};

export default PaymentDestinationField;
