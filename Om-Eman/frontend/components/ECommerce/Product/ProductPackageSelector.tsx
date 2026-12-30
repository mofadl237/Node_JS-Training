"use client";

import { useRef, useState } from "react";
import { pickLocalized } from "@/lib/localized";
import { feedback } from "@/lib/storeFeedback";
import type { IStorefrontPackage, IStorefrontBundleComponent } from "@/interface";
import { BundleContents } from "./BundleContents";
import { ProductAddToCart } from "./ProductAddToCart";
import { ProductPackages } from "./ProductPackages";

interface IProps {
  locale: string;
  packages: IStorefrontPackage[];
  productName: string;
  components?: IStorefrontBundleComponent[];
}

const firstAvailableId = (packages: IStorefrontPackage[]): string | null =>
  packages.find((pkg) => pkg.stockStatus === "IN_STOCK")?.id ?? null;

export const ProductPackageSelector = ({ locale, packages, productName, components = [] }: IProps) => {
  const sourceRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(() => firstAvailableId(packages));
  const selected = packages.find((pkg) => pkg.id === selectedId) ?? null;
  const canAdd = selected?.stockStatus === "IN_STOCK";
  const slot = selected?.bundleSlot ?? packages[0]?.bundleSlot ?? 1;
  const contents = components.filter(row => (row.bundleSlot ?? 1) === slot);
  const packageName = selected
    ? pickLocalized(locale, selected.nameAr, selected.nameEn) ?? productName
    : productName;

  return (
    <div ref={sourceRef} className="space-y-4">
      <ProductPackages
        locale={locale}
        packages={packages}
        productName={productName}
        selectedId={selectedId}
        onSelect={id => { setSelectedId(id); feedback("package"); }}
      />
      <ProductAddToCart
        productPackageId={selected?.id ?? null}
        sourceRef={sourceRef}
        canAdd={canAdd}
        packageName={packageName}
      />
      {contents.length > 0 && <BundleContents key={slot} components={contents} />}
    </div>
  );
};
