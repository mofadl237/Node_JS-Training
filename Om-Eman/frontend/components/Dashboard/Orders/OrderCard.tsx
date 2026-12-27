import { memo } from "react";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { IOrderListRow } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import { orderCustomerName } from "@/lib/orderFormat";
import { formatPriceAmount } from "@/lib/price";
import type { IOrderListLabels } from "./orderListLabels";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";
import ShipmentStatusBadge from "./ShipmentStatusBadge";
import OrderWhatsAppLink from "./OrderWhatsAppLink";
import BranchBadge from "./Branch/BranchBadge";

interface IProps {
  order: IOrderListRow;
  locale: TLocale;
  rowIndex: number;
  labels: IOrderListLabels;
}

const OrderCard = ({ order, locale, rowIndex, labels }: IProps) => {
  const name = orderCustomerName(order.customer, labels.noName);
  const paymentMethod = order.paymentMethod ? labels.paymentMethod[order.paymentMethod] : null;
  const animationDelay = `${Math.min(rowIndex, 8) * 30}ms`;

  return (
    <article
      className="dashboard-lift-card space-y-4 rounded-md border border-ink/10 bg-surface p-4 shadow-rest motion-safe:animate-fade-up motion-reduce:animation-none"
      style={{ animationDelay }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-display text-lg text-ink" dir="ltr">{order.orderNumber}</p>
          <BranchBadge branchMode={order.branchMode} />
          <p className="text-sm text-ink-soft">{formatCairoDateTime(order.placedAt, locale)}</p>
        </div>
        <OrderStatusBadge status={order.status} label={labels.status[order.status]} />
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-ink-soft">{labels.columns.customer}</p>
          <p className="font-semibold text-ink">{name}</p>
          {order.customer.phone ? (
            <p className="text-xs text-ink-soft" dir="ltr">{order.customer.phone}</p>
          ) : null}
          {order.customer.isGuest ? <Badge variant="outline">{labels.guest}</Badge> : null}
        </div>
        <div>
          <p className="text-ink-soft">{labels.columns.total}</p>
          <p className="font-semibold text-ink">
            {formatPriceAmount(order.grandTotal)} {labels.currency}
          </p>
          <p className="text-xs text-ink-soft">
            {labels.columns.items}: {order.itemsCount}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-ink-soft">{labels.columns.payment}</p>
          <PaymentStatusBadge
            status={order.paymentStatus}
            label={labels.paymentStatus[order.paymentStatus]}
          />
          {paymentMethod ? <p className="text-xs text-ink-soft">{paymentMethod}</p> : null}
        </div>
        <div className="space-y-1">
          <p className="text-ink-soft">{labels.columns.shipment}</p>
          {order.activeShipmentStatus ? (
            <ShipmentStatusBadge
              status={order.activeShipmentStatus}
              label={labels.shipmentStatus[order.activeShipmentStatus]}
            />
          ) : (
            <p className="text-sm text-ink-soft">{labels.noShipment}</p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/dashboard/orders/${order.id}`} className={buttonVariants({ variant: "soft" })}>
          <Eye aria-hidden="true" className="size-4" />{labels.view}
        </Link>
        <OrderWhatsAppLink locale={locale} phone={order.customer.phone} order={order} items={order.items} />
      </div>
    </article>
  );
};

export default memo(OrderCard);
