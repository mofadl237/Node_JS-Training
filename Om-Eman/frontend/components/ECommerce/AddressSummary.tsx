import { useLocale, useTranslations } from "next-intl";
import type { TSavedAddress } from "@/validation/checkoutAddresses";

export default function AddressSummary({ row }: { row: TSavedAddress }) {
  const t = useTranslations("checkout");
  const separator = useLocale() === "ar" ? "، " : ", ";
  const { address: a, label } = row;
  const detail = [a.building && t("buildingNumber", { number: a.building }),
    a.floor && t("floorNumber", { number: a.floor }), a.landmark].filter(Boolean).join(separator);
  return <span className="grid min-w-0 gap-1 text-start text-sm leading-relaxed [overflow-wrap:anywhere]">
    <strong className="text-base text-ink">{[label, a.street].filter(Boolean).join(" · ")}</strong>
    <span className="text-ink-soft">{[a.district, a.city, a.governorate].filter(Boolean).join(separator)}</span>
    {detail && <span className="text-ink-soft">{detail}</span>}
  </span>;
}
