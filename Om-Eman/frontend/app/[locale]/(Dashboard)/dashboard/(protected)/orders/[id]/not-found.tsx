"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/Button";

const OrderNotFound = () => {
  const t = useTranslations("dashboard.orders");

  return (
    <div className="mx-auto max-w-xl space-y-4 py-16 text-center">
      <h1 className="font-display text-3xl text-ink">{t("notFoundTitle")}</h1>
      <p className="text-ink-soft">{t("notFoundBody")}</p>
      <Link href="/dashboard/orders" className={buttonVariants({ variant: "soft" })}>
        {t("backToOrders")}
      </Link>
    </div>
  );
};

export default OrderNotFound;
