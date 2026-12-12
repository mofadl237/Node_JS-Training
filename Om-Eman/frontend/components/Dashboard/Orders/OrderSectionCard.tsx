import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface IProps {
  title: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

const OrderSectionCard = ({ title, children, className, action }: IProps) => (
  <section
    className={cn(
      "space-y-4 rounded-md border border-ink/10 bg-surface p-5 shadow-rest motion-safe:animate-fade-up motion-reduce:animation-none",
      className,
    )}
  >
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display text-xl text-ink">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

export default OrderSectionCard;
