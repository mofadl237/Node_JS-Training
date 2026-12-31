"use client";

import { MapPinHouse } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCheckoutAddressesQuery } from "@/store/checkoutApi";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import AddressSummary from "../AddressSummary";

export default function AccountAddresses({ customerId }: { customerId: string }) {
  const t = useTranslations();
  const { currentData, isError, refetch } = useCheckoutAddressesQuery(customerId);
  const [first, ...others] = currentData ?? [];
  return <section id="account-addresses-panel" className="scroll-mt-28 space-y-4 rounded-2xl border border-primary/15 bg-surface p-5 shadow-rest">
    <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
      <MapPinHouse aria-hidden className="size-5 text-primary" />{t("account.addressesTitle")}
    </h2>
    {isError ? <Button type="button" size="sm" variant="soft" onClick={() => refetch()}>{t("checkout.retryAddresses")}</Button>
      : !currentData ? <Skeleton className="h-24 rounded-xl" />
      : first ? <>
        <div className="space-y-2 rounded-xl bg-primary/5 p-3">
          <p className="text-xs font-semibold text-primary">{t("account.nextDelivery")}</p>
          <AddressSummary row={first} />
        </div>
        {others.length > 0 && <details className="group">
          <summary className="cursor-pointer py-1 text-sm font-semibold text-primary">{t("account.moreAddresses", { count: others.length })}</summary>
          <div className="max-h-72 divide-y divide-ink/10 overflow-y-auto motion-safe:animate-page-in">
            {others.map((row, index) => <div key={index} className="py-3"><AddressSummary row={row} /></div>)}
          </div>
        </details>}
        <p className="text-xs leading-relaxed text-ink-soft">{t("account.addressHint")}</p>
      </> : <p className="text-sm leading-relaxed text-ink-soft">{t("account.noAddresses")}</p>}
  </section>;
}
