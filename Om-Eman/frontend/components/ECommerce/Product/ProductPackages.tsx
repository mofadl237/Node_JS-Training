"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import type { IStorefrontPackage } from "@/interface";
import { ProductPackageOption } from "./ProductPackageOption";

interface IProps {
  locale: string;
  packages: IStorefrontPackage[];
  productName: string;
  selectedId: string | null;
  onSelect: (packageId: string) => void;
}

export const ProductPackages = ({ locale, packages, productName, selectedId, onSelect }: IProps) => {
  const t = useTranslations("productDetail");

  return (
    <section className="space-y-2.5">
      <h2 className="font-display text-base text-ink">{t("packagesTitle")}</h2>
      <ul className="grid grid-cols-2 gap-2">
        {packages.map((pkg) => (
          <li key={pkg.id} className="min-w-0">
            <ProductPackageOption
              pkg={pkg}
              locale={locale}
              productName={productName}
              isSelected={pkg.id === selectedId}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ul>
      {packages.length > 0 && (
        <p className="flex items-start gap-2 rounded-md bg-surface-2 px-3 py-2 text-sm leading-relaxed text-ink">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          {t("packageNotice")}
        </p>
      )}
    </section>
  );
};
