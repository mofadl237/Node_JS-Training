import { memo } from "react";
import type { TPaymentStatus } from "@/interface";
import { PaymentStatusStyles } from "./dashboardStatusStyles";
import DashboardStatusBadge from "./DashboardStatusBadge";

interface IProps {
  status: TPaymentStatus;
  label: string;
  animateChanges?: boolean;
}

const PaymentStatusBadge = ({ status, ...props }: IProps) => (
  <DashboardStatusBadge status={status} {...props} {...PaymentStatusStyles[status]} />
);

export default memo(PaymentStatusBadge);
