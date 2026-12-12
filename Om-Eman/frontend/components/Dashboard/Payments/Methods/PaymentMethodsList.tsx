"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import type { IOnlinePaymentDestination } from "@/interface/onlinePayment";

interface IProps {
  methods: IOnlinePaymentDestination[];
  isBusy: boolean;
  onEdit: (method: IOnlinePaymentDestination) => void;
  onRemove: (id: string) => Promise<boolean>;
}

const PaymentMethodsList = ({ methods, isBusy, onEdit, onRemove }: IProps) => {
  const t = useTranslations();
  if (!methods.length) return <p className="rounded-md bg-surface-2 p-4 text-ink-soft">{t("dashboard.paymentDestinations.empty")}</p>;

  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {methods.map((method) => (
        <li key={method.id} className="space-y-3 rounded-md border border-ink/10 bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="break-words font-semibold">{method.label}</p>
            <Badge variant={method.enabled ? "primary" : "outline"}>{t(`dashboard.paymentDestinations.${method.enabled ? "enabled" : "disabled"}`)}</Badge>
          </div>
          <p className="text-sm text-ink-soft">{t(`onlinePayment.channels.${method.channel}`)} · <bdi dir="ltr">{method.destination}</bdi></p>
          <div className="flex flex-wrap gap-2">
            <Button variant="soft" disabled={isBusy} onClick={() => onEdit(method)}>{t("dashboard.paymentDestinations.edit")}</Button>
            <Dialog title={t("dashboard.paymentDestinations.remove")} body={t("dashboard.paymentDestinations.removeBody", { name: method.label })}
              confirmLabel={t("dashboard.paymentDestinations.remove")} cancelLabel={t("dashboard.paymentDestinations.cancel")}
              isBusy={isBusy} onConfirm={() => onRemove(method.id)}
              trigger={(props) => <Button {...props} variant="ghost" disabled={isBusy}>{t("dashboard.paymentDestinations.remove")}</Button>} />
          </div>
        </li>
      ))}
    </ul>
  );
};

export default PaymentMethodsList;
