import { CountUp } from "@/components/Animation/CountUp";
import type { TLocale } from "@/lib/locale";

interface IProps {
  value: number;
  locale: TLocale;
  label: string;
  announcement: string;
}

const PaymentsQueueCount = ({ value, locale, label, announcement }: IProps) => (
  <div role="status" aria-atomic="true" className="w-fit rounded-md border border-status-wait/40 bg-status-wait/10 px-4 py-2">
    <span className="sr-only">{announcement}</span>
    <span aria-hidden="true" className="flex items-baseline gap-2 text-sm text-ink">
      <span className="inline-grid font-display text-xl font-bold tabular-nums">
        <bdi className="invisible [grid-area:1/1]">{new Intl.NumberFormat(locale).format(value)}</bdi>
        <bdi className="[grid-area:1/1]"><CountUp value={value} locale={locale} animateOnFirstView /></bdi>
      </span>
      {label}
    </span>
  </div>
);

export default PaymentsQueueCount;
