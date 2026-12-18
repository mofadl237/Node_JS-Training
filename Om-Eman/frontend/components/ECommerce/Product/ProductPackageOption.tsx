"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/shared/PriceTag";
import { pickLocalized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import type { IStorefrontPackage } from "@/interface";

interface IProps {
  pkg: IStorefrontPackage;
  locale: string;
  productName: string;
  isSelected: boolean;
  onSelect: (packageId: string) => void;
}

export const ProductPackageOption = ({ pkg, locale, productName, isSelected, onSelect }: IProps) => {
  const t = useTranslations("product");
  const tDetail = useTranslations("productDetail");
  const name =
    (pickLocalized(locale, pkg.nameAr, pkg.nameEn) ??
    `${pkg.sizeValue} ${tDetail(`unit.${pkg.sizeUnit}`)}`) ||
    productName;
  const isAvailable = pkg.stockStatus === "IN_STOCK";
  const inputId = `product-package-${pkg.id}`;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        "block h-full cursor-pointer rounded-xl border px-3 py-2.5 transition-colors duration-200",
        isSelected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-ink/10 hover:bg-surface-2",
        !isAvailable && "cursor-not-allowed opacity-60",
      )}
    >
      <input
        id={inputId}
        type="radio"
        name="product-package"
        value={pkg.id}
        checked={isSelected}
        disabled={!isAvailable}
        onChange={() => onSelect(pkg.id)}
        className="peer sr-only"
      />
      <div className="space-y-1.5 rounded-lg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-medium text-ink" title={name}>
            {name}
          </p>
          {!isAvailable ? <Badge variant="soldOut">{t("soldOut")}</Badge> : null}
        </div>
        <PriceTag price={pkg.sellingPrice} compareAt={pkg.compareAtPrice} />
      </div>
    </label>
  );
};
