import { memo } from "react";
import { Eye } from "lucide-react";
import { TD, TR } from "@/components/ui/Table";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { IOrderListRow } from "@/interface";
import { formatCairoDateTime } from "@/lib/cairoTime";
import { DASHBOARD_TABLE_ACTION_CELL_CLASS } from "@/lib/dashboardTableClasses";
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

const OrderRow = ({ order, locale, rowIndex, labels }: IProps) => {
  const name = orderCustomerName(order.customer, labels.noName);
  const paymentMethod = order.paymentMethod ? labels.paymentMethod[order.paymentMethod] : null;
  const placedAt = formatCairoDateTime(order.placedAt, locale);
  const animationDelay = `${Math.min(rowIndex, 8) * 30}ms`;

  return (
    <TR className="dashboard-order-row motion-safe:animate-fade-up active:bg-surface-2/80" style={{ animationDelay }}>
      <TD>
        <span className="font-semibold" dir="ltr">{order.orderNumber}</span>
        <BranchBadge branchMode={order.branchMode} />
      </TD>
      <TD>
        <div className="space-y-1">
          <span className="font-semibold">{name}</span>
          {order.customer.phone ? (
            <span className="block text-xs text-ink-soft" dir="ltr">{order.customer.phone}</span>
          ) : null}
        </div>
      </TD>
      <TD className="whitespace-nowrap text-ink-soft">{placedAt}</TD>
      <TD>
        <OrderStatusBadge status={order.status} label={labels.status[order.status]} />
      </TD>
      <TD>
        <div className="space-y-1">
          <PaymentStatusBadge
            status={order.paymentStatus}
            label={labels.paymentStatus[order.paymentStatus]}
          />
          {paymentMethod ? (
            <span className="block text-xs text-ink-soft">{paymentMethod}</span>
          ) : null}
        </div>
      </TD>
      <TD className="whitespace-nowrap">{order.itemsCount}</TD>
      <TD className="whitespace-nowrap font-semibold">
        {formatPriceAmount(order.grandTotal)} {labels.currency}
      </TD>
      <TD>
        {order.activeShipmentStatus ? (
          <ShipmentStatusBadge
            status={order.activeShipmentStatus}
            label={labels.shipmentStatus[order.activeShipmentStatus]}
          />
        ) : (
          <span className="text-ink-soft">{labels.noShipment}</span>
        )}
      </TD>
      <TD className={DASHBOARD_TABLE_ACTION_CELL_CLASS}>
        <div className="flex flex-wrap items-center gap-1">
          <Link href={`/dashboard/orders/${order.id}`} aria-label={labels.view} title={labels.view}
            className={buttonVariants({ variant: "ghost", className: "dashboard-order-row-action min-w-11 shrink-0 px-2 text-sm" })}>
            <Eye aria-hidden="true" className="size-4" />
            <span className="hidden xl:inline">{labels.view}</span>
          </Link>
          <OrderWhatsAppLink locale={locale} phone={order.customer.phone} order={order} items={order.items} />
        </div>
      </TD>
    </TR>
  );
};

export default memo(OrderRow);
