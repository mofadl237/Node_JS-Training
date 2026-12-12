import { memo } from "react";
import type { TOrderStatus } from "@/interface";
import { OrderStatusStyles } from "./dashboardStatusStyles";
import DashboardStatusBadge from "./DashboardStatusBadge";

interface IProps {
  status: TOrderStatus;
  label: string;
  animateChanges?: boolean;
}

const OrderStatusBadge = ({ status, ...props }: IProps) => (
  <DashboardStatusBadge status={status} {...props} {...OrderStatusStyles[status]} />
);

export default memo(OrderStatusBadge);
