import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { IStatusStyle } from "./dashboardStatusStyles";

interface IProps extends IStatusStyle {
  status: string;
  label: string;
  animateChanges?: boolean;
}

const DashboardStatusBadge = ({ status, label, tone, icon: Icon, animateChanges = false }: IProps) => {
  const badge = (
    <Badge key={status} data-tone={tone}
      className={cn("dashboard-status-badge min-w-0 max-w-full gap-1 px-2.5 text-xs", animateChanges && "dashboard-status-change")}>
      <Icon aria-hidden="true" className="dashboard-status-icon size-3.5 shrink-0" />
      <span className="min-w-0">{label}</span>
    </Badge>
  );

  return animateChanges ? <span role="status" className="inline-flex max-w-full">{badge}</span> : badge;
};

export default DashboardStatusBadge;
