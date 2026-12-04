import { memo } from "react";
import { Badge } from "@/components/ui/Badge";
import { Link } from "@/i18n/navigation";
import type {
  IReadinessSummary,
  TReadinessCheckState,
} from "@/interface";
import { cn } from "@/lib/utils";
import type { IProductReadinessPanelLabels } from "./ProductReadinessPanel";
import { READINESS_ITEM_MOTION_CLASS } from "./workspaceMotionClass";

const STATE_VARIANTS: Record<TReadinessCheckState, "accent" | "soldOut" | "outline"> = {
  pass: "accent",
  fail: "soldOut",
  advisory: "outline",
};

interface IProps {
  summary: IReadinessSummary;
  labels: IProductReadinessPanelLabels;
}

const ProductReadinessCheckList = ({ summary, labels }: IProps) => {
  const stateLabels: Record<TReadinessCheckState, string> = {
    pass: labels.pass,
    fail: labels.fail,
    advisory: labels.advisory,
  };

  return (
    <ul className="grid gap-2 border-t border-ink/10 p-3 pt-4 sm:grid-cols-2">
      {summary.checks.map((item, index) => (
        <li
          key={item.id}
          className={cn("rounded-sm bg-surface-2 p-3", READINESS_ITEM_MOTION_CLASS)}
          style={{ animationDelay: `${Math.min(index, 8) * 25}ms` }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-ink">{labels.checkTitles[item.id]}</span>
            <Badge
              variant={STATE_VARIANTS[item.state]}
              className={item.state === "fail" ? "bg-danger/10 text-danger" : undefined}
            >
              {stateLabels[item.state]}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            {labels.checkBodies[item.id][item.state] ?? labels.checkBodies[item.id].fail}
          </p>
          {item.fixHref ? (
            <Link
              href={item.fixHref}
              className="mt-2 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {labels.open}
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
};

export default memo(ProductReadinessCheckList);
