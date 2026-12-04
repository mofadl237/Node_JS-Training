"use client";

import { forwardRef } from "react";
import { Input, type IInputProps } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

const MoneyInput = forwardRef<HTMLInputElement, IInputProps>(
  ({ className, ...props }, ref) => (
    <Input
      ref={ref}
      dir="ltr"
      inputMode="decimal"
      autoComplete="off"
      className={cn("text-start tabular-nums", className)}
      {...props}
    />
  ),
);

MoneyInput.displayName = "MoneyInput";

export default MoneyInput;
