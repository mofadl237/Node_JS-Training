import { ArrowRight } from "lucide-react";
import { PulseRing } from "@/components/Animation/PulseRing";

interface IProps {
  fromLabel: string | null;
  toLabel: string;
  currentLabel?: string;
  timestamp: string;
  formattedTime: string;
  notes: string | null;
  hasConnector: boolean;
}

const OrderTimelineStep = ({ fromLabel, toLabel, currentLabel, timestamp, formattedTime, notes, hasConnector }: IProps) => (
  <div className="relative flex gap-3 ps-1">
    <div aria-hidden="true" className="mt-1 flex w-3 shrink-0 flex-col items-center">
      {currentLabel ? (
        <PulseRing className="size-3 rounded-full bg-primary" />
      ) : <span className="size-2.5 shrink-0 rounded-full bg-ink/35" />}
      {hasConnector ? <span className="h-full min-h-6 w-px bg-ink/15" /> : null}
    </div>
    <div className="min-w-0 space-y-1 pb-1 text-sm">
      <p className="flex flex-wrap items-center gap-1.5 font-semibold text-ink">
        {fromLabel ? (
          <><span>{fromLabel}</span>{" "}<ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" /></>
        ) : null}
        <span>{toLabel}</span>
      </p>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">
        <time dateTime={timestamp}>{formattedTime}</time>
        {currentLabel ? <span className="rounded-full bg-surface-2 px-2 py-0.5 font-semibold text-ink">{currentLabel}</span> : null}
      </p>
      {notes ? <p className="break-words text-ink-soft">{notes}</p> : null}
    </div>
  </div>
);

export default OrderTimelineStep;
