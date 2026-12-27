import { CalendarDays, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { monthSchema } from "@/validation/adminOverview";

interface IProps {
  month: string;
  current: string;
  onMonth: (month: string) => void;
  refresh: () => void;
  busy: boolean;
}

const MonthBar = ({ month, current, onMonth, refresh, busy }: IProps) => {
  const t = useTranslations("dashboard.overview");
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        <CalendarDays aria-hidden className="size-5 text-primary" />{t("month")}
        <input type="month" value={month} min="2000-01" max="2099-12"
          onChange={(event) => { if (monthSchema.safeParse(event.target.value).success) onMonth(event.target.value); }}
          className="min-h-11 rounded-md border border-ink/15 bg-surface px-3" />
      </label>
      <Button variant="ghost" onClick={() => onMonth(current)}>{t("thisMonth")}</Button>
      <Button variant="soft" className="ms-auto px-4" disabled={busy} onClick={() => refresh()}>
        <RefreshCw aria-hidden className={busy ? "size-4 motion-safe:animate-spin" : "size-4"} />{t("refresh")}
      </Button>
    </div>
  );
};

export default MonthBar;
