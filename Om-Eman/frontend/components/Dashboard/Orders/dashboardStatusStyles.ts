import {
  CircleCheck, CircleSlash, Clock3, FileText, Inbox, MapPin, Package, PackageCheck,
  PackageOpen, ShieldCheck, Truck, XCircle, type LucideIcon,
} from "lucide-react";
import type { TOrderStatus, TPaymentStatus, TShipmentStatus } from "@/interface";

type TStatusTone = "neutral" | "waiting" | "moving" | "complete" | "issue" | "muted";

export interface IStatusStyle {
  tone: TStatusTone;
  icon: LucideIcon;
}

export const OrderStatusStyles: Readonly<Record<TOrderStatus, IStatusStyle>> = {
  RECEIVED: { tone: "neutral", icon: Inbox },
  CONFIRMED: { tone: "complete", icon: ShieldCheck },
  PREPARING: { tone: "waiting", icon: PackageOpen },
  SHIPPED: { tone: "moving", icon: Truck },
  DELIVERED: { tone: "complete", icon: PackageCheck },
  FAILED_DELIVERY: { tone: "issue", icon: XCircle },
  CANCELED: { tone: "muted", icon: CircleSlash },
};

export const PaymentStatusStyles: Readonly<Record<TPaymentStatus, IStatusStyle>> = {
  PENDING: { tone: "neutral", icon: Clock3 },
  PROOF_UPLOADED: { tone: "waiting", icon: FileText },
  CONFIRMED: { tone: "complete", icon: CircleCheck },
  REJECTED: { tone: "issue", icon: XCircle },
  CANCELED: { tone: "muted", icon: CircleSlash },
};

export const ShipmentStatusStyles: Readonly<Record<TShipmentStatus, IStatusStyle>> = {
  PENDING: { tone: "neutral", icon: Clock3 },
  PREPARING: { tone: "waiting", icon: PackageOpen },
  PICKED_UP: { tone: "moving", icon: Package },
  IN_TRANSIT: { tone: "moving", icon: Truck },
  OUT_FOR_DELIVERY: { tone: "moving", icon: MapPin },
  DELIVERED: { tone: "complete", icon: PackageCheck },
  FAILED: { tone: "issue", icon: XCircle },
  CANCELED: { tone: "muted", icon: CircleSlash },
};
