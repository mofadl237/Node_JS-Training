import { memo } from "react";
import { ChevronDown, ReceiptText } from "lucide-react";
import { useTranslations } from "next-intl";
import TrackStatusBadge from "@/components/ECommerce/Track/TrackStatusBadge";
import { GlowCard } from "@/components/shared/GlowCard";
import { useAuthLocale } from "@/hooks/useAuthLocale";
import { currentOrderStage } from "@/lib/accountOrders";
import { pickLocalized } from "@/lib/localized";
import { formatPriceAmount } from "@/lib/price";
import { formatTrackDate } from "@/lib/trackFormat";
import type { TAccountOrder } from "@/validation/accountOrders";
import OrderProgress from "./OrderProgress";
import OrderContact from "./OrderContact";
import OrderBreakdown from "./OrderBreakdown";

interface IProps {
  order: TAccountOrder;
  highlighted: boolean;
}

const AccountOrderCard = ({ order, highlighted }: IProps) => {
  // 1- state
  const t = useTranslations();
  const locale = useAuthLocale() ?? "ar";
  const stage = currentOrderStage(order);
  const closed = order.status === "DELIVERED" || order.status === "CANCELED";
  const products = order.items.map((item) => pickLocalized(locale, item.nameAr, item.nameEn)).join(" · ");

  // 3- render
  return (
    <GlowCard isBeamActive={highlighted} hasSpotlight={false} className="overflow-hidden border border-ink/10">
      <article className="space-y-4 p-4 sm:p-6">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <ReceiptText aria-hidden className="size-4 text-primary" />
              <span className="sr-only">{t("track.summary.orderNumber")}</span>
              <bdi dir="ltr" className="[overflow-wrap:anywhere]">{order.orderNumber}</bdi>
              {closed && <TrackStatusBadge status={order.status} label={t(`account.orders.stage.${stage}`)} />}
            </h4>
            <time dateTime={order.placedAt} className="mt-1 block text-xs text-ink-soft">
              {formatTrackDate(order.placedAt, locale)}
            </time>
          </div>
          <p className="font-display text-xl font-bold text-primary tabular-nums">
            <span className="sr-only">{t("orderSuccess.grandTotal")}</span>
            {formatPriceAmount(order.grandTotal)} <span className="text-sm">{order.currency}</span>
          </p>
        </header>
        {!closed && <OrderProgress order={order} />}
        {products && <p className="line-clamp-2 text-sm text-ink-soft [overflow-wrap:anywhere]">{products}</p>}
        <OrderContact orderNumber={order.orderNumber} delivered={order.status === "DELIVERED"} />
        <details className="group border-t border-dashed border-ink/20">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 pt-2 text-sm font-semibold transition-colors hover:text-primary focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
            {t("account.orders.details")}
            <ChevronDown aria-hidden className="size-5 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <OrderBreakdown order={order} />
        </details>
      </article>
    </GlowCard>
  );
};

export default memo(AccountOrderCard);
