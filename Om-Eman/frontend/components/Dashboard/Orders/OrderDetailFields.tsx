import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface IField {
  label: string;
  value: ReactNode;
  dir?: "ltr";
}

interface IProps {
  fields: readonly IField[];
  className?: string;
}

const OrderDetailFields = ({ fields, className }: IProps) => (
  <dl className={cn("grid gap-3 text-sm sm:grid-cols-2", className)}>
    {fields.map(({ label, value, dir }) => (
      <div key={label} className="min-w-0">
        <dt className="text-ink-soft">{label}</dt>
        <dd className="break-words font-semibold text-ink">
          {dir ? <bdi dir={dir}>{value}</bdi> : value}
        </dd>
      </div>
    ))}
  </dl>
);

export default OrderDetailFields;
