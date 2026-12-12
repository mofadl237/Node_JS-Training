import { memo } from "react";
import type { TShipmentStatus } from "@/interface";
import { ShipmentStatusStyles } from "./dashboardStatusStyles";
import DashboardStatusBadge from "./DashboardStatusBadge";

interface IProps {
  status: TShipmentStatus;
  label: string;
  animateChanges?: boolean;
}

const ShipmentStatusBadge = ({ status, ...props }: IProps) => (
  <DashboardStatusBadge status={status} {...props} {...ShipmentStatusStyles[status]} />
);

export default memo(ShipmentStatusBadge);
