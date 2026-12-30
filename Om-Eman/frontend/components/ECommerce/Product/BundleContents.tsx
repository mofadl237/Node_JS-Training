"use client";

import { useTranslations } from "next-intl";
import { PriceTag } from "@/components/shared/PriceTag";
import type { IStorefrontBundleComponent } from "@/interface";
import { PackageSize } from "./PackageSize";

interface IProps {
  components: IStorefrontBundleComponent[];
}

export const BundleContents = ({ components }: IProps) => {
  const t = useTranslations("productDetail");
  const ordered = [...components].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section className="space-y-3 motion-safe:animate-page-in">
      <h2 className="font-display text-xl text-ink">{t("bundleTitle")}</h2>
      <ul className="space-y-3">
        {ordered.map((component) => {
          const pkg = component.componentPackage;
          const name = pkg.nameAr && pkg.nameAr !== pkg.product.nameAr
            ? `${pkg.product.nameAr} · ${pkg.nameAr}` : pkg.product.nameAr;
          return (
            <li key={component.componentPackage.sku} className="space-y-2 rounded-xl bg-surface p-4 shadow-rest">
              <p className="font-medium text-ink">
                {t("quantity", { quantity: component.quantity, name })}
              </p>
              <PackageSize
                sizeValue={component.componentPackage.sizeValue}
                sizeUnit={component.componentPackage.sizeUnit}
              />
              <PriceTag price={component.componentPackage.sellingPrice} />
            </li>
          );
        })}
      </ul>
    </section>
  );
};
