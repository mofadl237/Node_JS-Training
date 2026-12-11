import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface IProps {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

const FieldRow = ({ label, error, hint, className, children }: IProps) => (
  <label className={cn("block text-sm font-medium text-ink", className)}>
    {label}
    <span className="mt-1 block">{children}</span>
    {hint ? <span className="mt-1 block text-xs font-normal text-ink-soft">{hint}</span> : null}
    {error ? (
      <span role="alert" className="mt-1 block text-xs font-normal text-danger">
        {error}
      </span>
    ) : null}
  </label>
);

export default FieldRow;
