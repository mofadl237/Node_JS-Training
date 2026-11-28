import type { HTMLAttributes, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TTableProps = TableHTMLAttributes<HTMLTableElement>;
type TSectionProps = HTMLAttributes<HTMLTableSectionElement>;
type TRowProps = HTMLAttributes<HTMLTableRowElement>;
type THeaderProps = ThHTMLAttributes<HTMLTableCellElement>;
type TCellProps = TdHTMLAttributes<HTMLTableCellElement>;

export const Table = ({ className, ...props }: TTableProps) => (
  <div className="w-full overflow-x-auto rounded-md border border-ink/10 bg-surface">
    <table className={cn("w-full min-w-[56rem] border-collapse text-sm", className)} {...props} />
  </div>
);

export const THead = ({ className, ...props }: TSectionProps) => (
  <thead className={cn("bg-surface-2 text-ink-soft", className)} {...props} />
);

export const TBody = ({ className, ...props }: TSectionProps) => (
  <tbody className={cn("divide-y divide-ink/10", className)} {...props} />
);

export const TR = ({ className, ...props }: TRowProps) => (
  <tr className={cn("transition-colors hover:bg-surface-2/60", className)} {...props} />
);

export const TH = ({ className, scope = "col", ...props }: THeaderProps) => (
  <th scope={scope} className={cn("px-4 py-3 text-start font-semibold", className)} {...props} />
);

export const TD = ({ className, ...props }: TCellProps) => (
  <td className={cn("px-4 py-3 align-middle text-ink", className)} {...props} />
);
