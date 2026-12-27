import { PackageCheck, PackageOpen, Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAuthLocale } from "@/hooks/useAuthLocale";
import { formatCairoDateTime } from "@/lib/cairoTime";
import { ledgerAmount } from "@/lib/ledger";
import { pickLocalized } from "@/lib/localized";
import type { TGift } from "@/validation/gift";
import TrackStatusBadge from "@/components/ECommerce/Track/TrackStatusBadge";

const GiftReceipt = ({ gift }: { gift: TGift }) => {
  const t = useTranslations();
  const locale = useAuthLocale() ?? "ar";
  const { receipt, name } = gift;
  const currency = receipt.currency === "EGP" ? t("common.currencyEgp") : receipt.currency;
  const stage = receipt.status === "SHIPPED" && (receipt.shipment === "IN_TRANSIT" || receipt.shipment === "OUT_FOR_DELIVERY")
    ? `SHIPMENT_${receipt.shipment}` : receipt.status;
  const money = (amount: string) => <bdi className="whitespace-nowrap tabular-nums">{ledgerAmount(amount)} {currency}</bdi>;

  return (
    <section id="gift-receipt" aria-labelledby="gift-receipt-title" className="animate-fade-up scroll-mt-4 overflow-hidden rounded-lg border border-accent/25 bg-surface shadow-hover">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-accent/35 bg-linear-to-bl from-card-2 to-surface p-5 sm:p-6">
        <div>
          <h2 id="gift-receipt-title" className="flex items-center gap-2 font-display text-xl font-bold text-primary sm:text-2xl">
            <PackageCheck aria-hidden className="shrink-0" />{name ? t("gift.receipt.personal", { name }) : t("gift.receipt.title")}
          </h2>
          <p className="mt-1 text-sm leading-6 text-ink-soft">{t("orderSuccess.orderNumber")} <bdi>{receipt.number}</bdi> · <time dateTime={receipt.placedAt}>{formatCairoDateTime(receipt.placedAt, locale)}</time></p>
        </div>
        <TrackStatusBadge status={receipt.status} label={t(`account.orders.stage.${stage}`)} className="text-sm" />
      </header>
      <ul className="divide-y divide-ink/10 px-4 sm:px-6">
        {receipt.items.map((item, index) => {
          const product = pickLocalized(locale, item.ar, item.en);
          const pack = pickLocalized(locale, item.packageAr, item.packageEn);
          const Icon = item.components.length ? PackageOpen : Sprout;
          return (
            <li key={`${item.ar}-${index}`} className="animate-fade-up flex items-start gap-3 py-4" style={{ animationDelay: `${Math.min(index, 5) * 65}ms` }}>
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-card-1 text-primary"><Icon className="size-5" aria-hidden /></span>
              <div className="min-w-0 grow space-y-1 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap justify-between gap-2 font-bold"><span>{product}</span>{money(item.total)}</div>
                <p className="text-sm text-ink-soft">{pack && pack !== product && <><bdi>{pack}</bdi> · </>}{t("track.items.quantity", { quantity: item.quantity })} × {money(item.price)}</p>
                {item.components.length > 0 && <div className="pt-2">
                  <p className="mb-2 text-xs font-semibold text-ink-soft">{t(item.currentComponents ? "gift.receipt.current" : "productDetail.bundleTitle")}</p>
                  <ul className="flex flex-wrap gap-2">{item.components.map((part, i) => (
                    <li key={`${part.ar}-${i}`} className="rounded-full bg-card-2 px-3 py-1 text-sm text-ink">
                      {pickLocalized(locale, part.ar, part.en)}{part.quantity && ` × ${part.quantity}`}
                    </li>
                  ))}</ul>
                </div>}
              </div>
            </li>
          );
        })}
      </ul>
      <dl className="space-y-2 border-t border-dashed border-ink/15 bg-paper/65 px-5 py-4 text-sm sm:px-6">
        {receipt.paymentMethod && <div className="flex flex-wrap justify-between gap-2">
          <dt>{t("orderSuccess.paymentMethod")}</dt><dd>{t(receipt.paymentMethod === "COD" ? "orderSuccess.paymentCod" : "orderSuccess.paymentOnline")}</dd>
        </div>}
        {receipt.paymentStatus && <div className="flex flex-wrap justify-between gap-2">
          <dt>{t("track.summary.paymentStatus")}</dt><dd>{t(`track.paymentStatus.${receipt.paymentStatus}`)}</dd>
        </div>}
        {(["subtotal", "discount", "shipping", "grandTotal"] as const).map((key) => key === "discount" && Number(receipt.discount) === 0 ? null : (
          <div key={key} className="flex justify-between gap-2 text-ink-soft last:border-t last:border-ink/10 last:pt-3 last:text-lg last:font-bold last:text-primary">
            <dt>{t(`orderSuccess.${key}`)}</dt><dd>{key === "discount" && "−"}{money(receipt[key])}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default GiftReceipt;
