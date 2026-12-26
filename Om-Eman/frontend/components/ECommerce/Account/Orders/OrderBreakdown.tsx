import { useTranslations } from "next-intl";
import { useAuthLocale } from "@/hooks/useAuthLocale";
import { accountOrderEvents } from "@/lib/accountOrders";
import { pickLocalized } from "@/lib/localized";
import { formatPriceAmount } from "@/lib/price";
import { formatTrackDate } from "@/lib/trackFormat";
import type { TAccountOrder } from "@/validation/accountOrders";

interface IProps {
  order: TAccountOrder;
}

const OrderBreakdown = ({ order }: IProps) => {
  // 1- state
  const t = useTranslations();
  const locale = useAuthLocale() ?? "ar";
  const events = accountOrderEvents(order);
  const amount = (value: string) => `${formatPriceAmount(value)} ${order.currency}`;
  const totals = [
    { label: "subtotal", value: order.subtotal },
    { label: "discount", value: order.discountTotal, hide: Number(order.discountTotal) === 0 },
    { label: "shipping", value: order.shippingTotal },
    { label: "tax", value: order.taxTotal, hide: Number(order.taxTotal) === 0 },
    { label: "grandTotal", value: order.grandTotal },
  ];

  // 3- render
  return (
    <div className="grid gap-5 pt-4 text-sm sm:grid-cols-[1.15fr_1fr]">
      <section className="min-w-0 space-y-3">
        <h5 className="font-semibold">{t("track.items.title")}</h5>
        <ul className="divide-y divide-ink/10">
          {order.items.map((item) => {
            const name = pickLocalized(locale, item.nameAr, item.nameEn);
            const pack = pickLocalized(locale, item.packageAr, item.packageEn);
            return (
              <li key={item.id} className="flex flex-wrap justify-between gap-1 py-2">
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <p className="font-semibold">{name}</p>
                  <p className="text-xs text-ink-soft">
                    {pack && pack !== name && <><bdi>{pack}</bdi> · </>}
                    {t("track.items.quantity", { quantity: item.quantity })}
                  </p>
                </div>
                <bdi className="tabular-nums">{amount(item.lineTotal)}</bdi>
              </li>
            );
          })}
        </ul>
        <dl className="space-y-2 rounded-md bg-paper p-3">
          {totals.filter((row) => !row.hide).map(({ label, value }) => (
            <div key={label} className="flex flex-wrap justify-between gap-1 last:border-t last:border-ink/10 last:pt-2 last:font-bold">
              <dt>{t(`orderSuccess.${label}`)}</dt>
              <dd dir="ltr" className="tabular-nums">{label === "discount" && "−"}{amount(value)}</dd>
            </div>
          ))}
        </dl>
        <p className="text-ink-soft">
          {order.paymentMethod && <>{t(order.paymentMethod === "COD" ? "orderSuccess.paymentCod" : "orderSuccess.paymentOnline")} · </>}
          {t("track.summary.paymentStatus")}: {t(`track.paymentStatus.${order.paymentStatus}`)}
        </p>
      </section>
      <section>
        <h5 className="mb-4 font-semibold">{t("account.orders.updates")}</h5>
        <ol className="ms-1.5">
          {events.map(({ stage, at }) => (
            <li key={`${stage}-${at}`} className="relative border-s border-primary/25 ps-5 pb-4 last:border-transparent first:font-semibold first:text-primary">
              <span aria-hidden className="absolute -start-1.5 top-1 size-3 rounded-full border-2 border-surface bg-primary ring-1 ring-primary/25" />
              <p>{t(`account.orders.stage.${stage}`)}</p>
              <time className="text-xs font-normal text-ink-soft" dateTime={at}>{formatTrackDate(at, locale)}</time>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

export default OrderBreakdown;
