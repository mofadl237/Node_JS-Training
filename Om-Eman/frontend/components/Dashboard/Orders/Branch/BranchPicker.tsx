"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { pickLocalized } from "@/lib/localized";
import { useSearchBranchPackagesQuery } from "@/store/dashboardBranchEndpoints";
import type { IBranchLine, TBranchPackage } from "@/validation/adminBranchOrder";

interface IProps {
  lines: IBranchLine[];
  onChange: (lines: IBranchLine[]) => void;
}

const BranchPicker = ({ lines, onChange }: IProps) => {
  const t = useTranslations();
  const locale = useLocale();
  const [search, setSearch] = useState("");
  const [q, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const { currentData, isError, isFetching, refetch } = useSearchBranchPackagesQuery(q);
  const label = (pack: TBranchPackage) => [
    pickLocalized(locale, pack.productAr, pack.productEn), pickLocalized(locale, pack.nameAr, pack.nameEn),
    `${pack.sizeValue} ${t(`productDetail.unit.${pack.sizeUnit}`)}`, pack.sku,
  ].filter(Boolean).join(" · ");

  const setQuantity = (pack: TBranchPackage, quantity: number) => {
    const exists = lines.some((line) => line.pack.id === pack.id);
    onChange(exists ? lines.map((line) => line.pack.id === pack.id ? { pack, quantity } : line) : [...lines, { pack, quantity }]);
  };

  return (
    <div className="min-w-0 space-y-3">
      <label className="block space-y-1">
        <span>{t("dashboard.branch.search")}</span>
        <Input type="search" value={search} maxLength={100} onChange={(event) => setSearch(event.target.value)} />
      </label>
      <div className="max-h-52 divide-y divide-ink/10 overflow-y-auto rounded-md border border-ink/10 bg-paper p-2">
        {isFetching || q !== search.trim() ? <p>{t("common.loading")}</p> : isError ? (
          <Button variant="soft" onClick={() => refetch()}>{t("errors.retry")}</Button>
        ) : !currentData?.data.length ? <p>{t("dashboard.branch.empty")}</p> : currentData.data.map((pack) => {
          const quantity = lines.find((line) => line.pack.id === pack.id)?.quantity ?? 0;
          return (
            <button type="button" key={pack.id} onClick={() => setQuantity(pack, quantity + 1)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-sm p-2 text-start transition-colors hover:bg-surface disabled:opacity-50"
              disabled={quantity >= 1000 || (!quantity && lines.length >= 50)}>
              <Plus aria-hidden className="size-4 shrink-0 text-primary" />
              <span className="grow [overflow-wrap:anywhere]">{label(pack)}</span>
              <bdi className="text-xs font-bold">{pack.price} {pack.currency}</bdi>
            </button>
          );
        })}
      </div>
      {lines.map(({ pack, quantity }) => (
        <div key={pack.id} className="flex items-center gap-2 rounded-md bg-surface-2 p-2">
          <span className="grow [overflow-wrap:anywhere]">{label(pack)}</span>
          <Input aria-label={`${t("dashboard.branch.quantity")} ${label(pack)}`} type="number" min={1} max={1000} required
            className="w-20 shrink-0 px-2" value={quantity || ""} onChange={(event) => setQuantity(pack, Number(event.target.value))} />
          <Button variant="ghost" className="size-10 shrink-0 p-0 text-danger" aria-label={t("cart.remove", { name: label(pack) })}
            onClick={() => onChange(lines.filter((line) => line.pack.id !== pack.id))}><Trash2 aria-hidden className="size-4" /></Button>
        </div>
      ))}
    </div>
  );
};

export default BranchPicker;
