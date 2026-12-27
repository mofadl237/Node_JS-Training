import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/Button";
import type { IOrderSummary } from "@/interface";
import type { TOrderContactItem } from "@/interface/dashboardOrder";
import { formatCairoDateTime } from "@/lib/cairoTime";
import type { TLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";
import OrderWhatsAppLink from "./OrderWhatsAppLink";
import BranchBadge from "./Branch/BranchBadge";

interface IProps {
  locale: TLocale;
  order: IOrderSummary;
  showPaymentStatus: boolean;
  phone: string | null;
  items: TOrderContactItem[];
}

const OrderHeader = async ({ locale, order, showPaymentStatus, phone, items }: IProps) => {
  const [t, tRoot] = await Promise.all([
    getTranslations({ locale, namespace: "dashboard.orders" }),
    getTranslations({ locale }),
  ]);

  return (
    <header className="space-y-4">
      <Link
        href="/dashboard/orders"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-fit")}
      >
        <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
        {t("backToOrders")}
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-ink-soft">{t("detail.orderNumber")}</p>
          <h1 className="font-display text-3xl text-ink" dir="ltr">{order.orderNumber}</h1>
          <BranchBadge branchMode={order.branchMode} />
          <p className="text-sm text-ink-soft">
            {t("detail.placedAt")}: {formatCairoDateTime(order.placedAt, locale)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <OrderStatusBadge animateChanges status={order.status} label={tRoot(`track.status.${order.status}`)} />
          {showPaymentStatus ? <OrderWhatsAppLink locale={locale} phone={phone} order={order} items={items} /> : null}
        </div>
      </div>
      <dl className="grid gap-3 rounded-md border border-ink/10 bg-surface p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-ink-soft">{t("detail.updatedAt")}</dt>
          <dd className="font-semibold text-ink">{formatCairoDateTime(order.updatedAt, locale)}</dd>
        </div>
        {showPaymentStatus ? (
          <div>
            <dt className="text-ink-soft">{t("detail.paymentStatus")}</dt>
            <dd><PaymentStatusBadge animateChanges status={order.paymentStatus} label={tRoot(`track.paymentStatus.${order.paymentStatus}`)} /></dd>
          </div>
        ) : null}
        {order.canceledAt ? (
          <div>
            <dt className="text-ink-soft">{t("detail.cancelReason")}</dt>
            <dd className="font-semibold text-ink">
              {order.cancelReason ?? t("notAvailable")}
            </dd>
          </div>
        ) : null}
      </dl>
    </header>
  );
};

export default OrderHeader;
