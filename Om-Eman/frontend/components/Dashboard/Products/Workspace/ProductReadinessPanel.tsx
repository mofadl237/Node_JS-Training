"use client";

import { memo, useState } from "react";
import { CheckCircle2, ChevronDown, CircleAlert, XCircle } from "lucide-react";
import type {
  IReadinessSummary,
  TReadinessCheckId,
  TReadinessCheckState,
} from "@/interface";
import { cn } from "@/lib/utils";
import ProductReadinessCheckList from "./ProductReadinessCheckList";
import { READINESS_PANEL_MOTION_CLASS } from "./workspaceMotionClass";

export interface IProductReadinessPanelLabels {
  title: string;
  visible: string;
  notVisible: string;
  issueCount: string;
  pass: string;
  fail: string;
  advisory: string;
  open: string;
  checkTitles: Record<TReadinessCheckId, string>;
  checkBodies: Record<TReadinessCheckId, Partial<Record<TReadinessCheckState, string>>>;
}

interface IProps {
  titleId: string;
  summary: IReadinessSummary;
  labels: IProductReadinessPanelLabels;
}

const ProductReadinessPanel = ({ titleId, summary, labels }: IProps) => {
  const hasBlockingFail = summary.blockingCount > 0;
  const hasAdvisoryIssue = summary.advisoryCount > 0;
  const [isOpen, setIsOpen] = useState(hasBlockingFail);
  const StatusIcon = hasBlockingFail ? XCircle : hasAdvisoryIssue ? CircleAlert : CheckCircle2;
  const statusClass = hasBlockingFail ? "text-danger" : hasAdvisoryIssue ? "text-accent" : "text-success";
  const panelId = `${titleId}-panel`;

  return (
    <section
      aria-labelledby={titleId}
      className={cn("overflow-hidden rounded-md border border-ink/10 bg-surface", READINESS_PANEL_MOTION_CLASS)}
      style={{ animationDelay: "60ms" }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full cursor-pointer list-none items-center gap-2 px-4 py-3 text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
      >
        <StatusIcon aria-hidden="true" className={cn("size-5 shrink-0", statusClass)} />
        <h2 id={titleId} className="min-w-0 flex-1 truncate text-sm font-semibold text-ink sm:text-base">
          {hasBlockingFail ? labels.notVisible : labels.visible}
        </h2>
        <span className="shrink-0 rounded-sm bg-surface-2 px-2 py-1 text-xs tabular-nums text-ink-soft">
          {labels.issueCount}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 shrink-0 text-ink-soft transition-transform duration-200 ease-out motion-reduce:transition-none", isOpen && "rotate-180")}
        />
      </button>
      <div id={panelId} aria-hidden={!isOpen} className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="overflow-hidden">
          <ProductReadinessCheckList summary={summary} labels={labels} />
        </div>
      </div>
    </section>
  );
};

export default memo(ProductReadinessPanel);
