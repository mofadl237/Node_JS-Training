"use client";

import { memo, useRef, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { GlowCard } from "@/components/shared/GlowCard";
import { PriceTag } from "@/components/shared/PriceTag";
import { StoreImage } from "@/components/shared/StoreImage";
import { useAddToCart } from "@/hooks/useAddToCart";
import { pickLocalized } from "@/lib/localized";
import { productHref } from "@/lib/routes";
import type { IStoreProductCard } from "@/interface";

interface IProps {
  product: IStoreProductCard;
  locale: string;
  isBeamActive?: boolean;
  isDemo?: boolean;
}

const ProductCardBase = ({ product, locale, isBeamActive = false, isDemo = false }: IProps) => {
  // 1- state
  const t = useTranslations("product");
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const [showAlternate, setShowAlternate] = useState(false);
  const name = pickLocalized(locale, product.nameAr, product.nameEn) ?? product.nameAr;
  const alt = pickLocalized(locale, product.primaryImage?.altAr ?? null, product.primaryImage?.altEn ?? null) ?? name;
  const categoryName = pickLocalized(locale, product.category.nameAr, product.category.nameEn);
  const accent = product.productType === "PREDEFINED_BUNDLE" ? "card-3" : "none";
  const canAddDirect = !isDemo && product.inStock && !product.price.hasMultiplePackages && Boolean(product.defaultPackageId);
  const needsChoice = !isDemo && product.inStock && product.price.hasMultiplePackages;
  const isUnavailable = !product.inStock || !product.defaultPackageId;
  const { addToCart, isAdding, isAdded } = useAddToCart({
    productPackageId: product.defaultPackageId,
    sourceRef: thumbRef,
    canAdd: canAddDirect,
  });

  // 2- handlers
  const onAdd = () => {
    void addToCart();
  };

  // 3- render
  const ctaLabel = isUnavailable ? t("soldOut") : needsChoice ? t("choosePackage") : isAdded ? t("addedToCart") : t("addToCart");

  return (
    <GlowCard accent={accent} isBeamActive={isBeamActive} className="group flex h-full flex-col overflow-hidden ring-1 ring-ink/5">
      <div className="relative aspect-square w-full bg-surface-2">
        <div ref={thumbRef} className="absolute inset-0">
          <StoreImage
            src={product.primaryImage?.url ?? null}
            alt={alt}
            sizes="(min-width:1440px) 360px, (min-width:1024px) 25vw, 50vw"
            className="object-cover transition-[opacity,transform] duration-300 ease-out motion-safe:group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
          />
        </div>
        {showAlternate && product.secondaryImage && product.secondaryImage.url !== product.primaryImage?.url ? (
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100">
            <StoreImage src={product.secondaryImage.url} alt="" sizes="(min-width:1440px) 360px, (min-width:1024px) 25vw, 50vw" className="object-cover" />
          </div>
        ) : null}
        <div className="pointer-events-none absolute start-2 top-2 z-10 flex flex-wrap gap-1">
          {product.productType === "PREDEFINED_BUNDLE" ? <Badge variant="bundle">{t("bundle")}</Badge> : null}
          {!product.inStock ? <Badge variant="soldOut">{t("soldOut")}</Badge> : null}
        </div>
      </div>
      <div className="flex min-h-44 flex-1 flex-col p-2.5 sm:p-4">
        <p className="h-4 truncate text-xs text-ink-soft">{categoryName ?? "\u00a0"}</p>
        <h3 className="mt-1 line-clamp-2 min-h-11 font-display text-base leading-snug text-ink [overflow-wrap:anywhere] sm:text-lg">
          <Link href={productHref(product.slug)} prefetch={false}
            onPointerEnter={event => { if (event.pointerType === "mouse" && product.secondaryImage) setShowAlternate(true); }}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary">
            {name}
          </Link>
        </h3>
        <p className="mt-1 h-4 text-xs text-ink-soft">
          {product.price.hasMultiplePackages ? t("priceFrom") : "\u00a0"}
        </p>
        <div className="mt-auto space-y-2 pt-1">
          <PriceTag price={product.price.from} compareAt={product.price.compareAtFrom} className="gap-1 text-sm sm:gap-2 sm:text-base" />
          {needsChoice ? (
            <Link
              href={productHref(product.slug)}
              prefetch={false}
              className="relative z-10 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-surface-2 px-1 text-center text-xs font-semibold text-ink transition-all hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary motion-safe:active:scale-95 sm:text-sm"
            >
              {ctaLabel}
            </Link>
          ) : (
            <Button
              variant={canAddDirect ? "primary" : "soft"}
              size="sm"
              className="relative z-10 h-auto min-h-11 w-full gap-1 px-1 text-xs sm:gap-2 sm:text-sm"
              disabled={!canAddDirect || isAdding || isAdded}
              onClick={onAdd}
              aria-label={ctaLabel}
            >
              <ShoppingCart aria-hidden="true" className="size-4" />
              {ctaLabel}
            </Button>
          )}
        </div>
      </div>
    </GlowCard>
  );
};

export const ProductCard = memo(ProductCardBase);
