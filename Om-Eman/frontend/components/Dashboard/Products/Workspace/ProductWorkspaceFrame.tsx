import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type {
  IProductRow,
  IReadinessSummary,
  TProductStatus,
  TProductType,
  TReadinessCheckId,
} from "@/interface";
import type { TLocale } from "@/lib/locale";
import ProductReadinessPanel, {
  type IProductReadinessPanelLabels,
} from "./ProductReadinessPanel";
import ProductSubNav, {
  type IProductSubNavLabels,
  type TProductWorkspaceSection,
} from "./ProductSubNav";
import ProductWorkspaceHeader, {
  type IProductWorkspaceHeaderLabels,
} from "./ProductWorkspaceHeader";

interface IProps {
  product: IProductRow;
  locale: TLocale;
  active: TProductWorkspaceSection;
  readiness: IReadinessSummary;
  children: ReactNode;
}

const ProductWorkspaceFrame = async ({ product, locale, active, readiness, children }: IProps) => {
  const t = await getTranslations({ locale });
  const status: Record<TProductStatus, string> = {
    DRAFT: t("dashboard.products.status.DRAFT"),
    ACTIVE: t("dashboard.products.status.ACTIVE"),
    INACTIVE: t("dashboard.products.status.INACTIVE"),
    ARCHIVED: t("dashboard.products.status.ARCHIVED"),
  };
  const productType: Record<TProductType, string> = {
    FINISHED: t("dashboard.products.productType.FINISHED"),
    PREDEFINED_BUNDLE: t("dashboard.products.productType.PREDEFINED_BUNDLE"),
  };
  const headerLabels: IProductWorkspaceHeaderLabels = { status, productType };
  const subNavLabels: IProductSubNavLabels = {
    navLabel: t("dashboard.workspace.navLabel"),
    details: t("dashboard.workspace.details"),
    packages: t("dashboard.workspace.packages"),
    images: t("dashboard.workspace.images"),
  };
  const checkTitles: Record<TReadinessCheckId, string> = {
    status: t("dashboard.readiness.checks.status.title"),
    publishWindow: t("dashboard.readiness.checks.publishWindow.title"),
    package: t("dashboard.readiness.checks.package.title"),
    sellingPrice: t("dashboard.readiness.checks.sellingPrice.title"),
    subcategory: t("dashboard.readiness.checks.subcategory.title"),
    category: t("dashboard.readiness.checks.category.title"),
    image: t("dashboard.readiness.checks.image.title"),
  };
  const checkBodies: IProductReadinessPanelLabels["checkBodies"] = {
    status: {
      pass: t("dashboard.readiness.checks.status.bodyPass"),
      fail: t("dashboard.readiness.checks.status.bodyFail"),
    },
    publishWindow: {
      pass: t("dashboard.readiness.checks.publishWindow.bodyPass"),
      fail: t("dashboard.readiness.checks.publishWindow.bodyFail"),
    },
    package: {
      pass: t("dashboard.readiness.checks.package.bodyPass"),
      fail: t("dashboard.readiness.checks.package.bodyFail"),
    },
    sellingPrice: {
      pass: t("dashboard.readiness.checks.sellingPrice.bodyPass"),
      fail: t("dashboard.readiness.checks.sellingPrice.bodyFail"),
    },
    subcategory: {
      pass: t("dashboard.readiness.checks.subcategory.bodyPass"),
      fail: t("dashboard.readiness.checks.subcategory.bodyFail"),
    },
    category: {
      pass: t("dashboard.readiness.checks.category.bodyPass"),
      fail: t("dashboard.readiness.checks.category.bodyFail"),
    },
    image: {
      pass: t("dashboard.readiness.checks.image.bodyPass"),
      advisory: t("dashboard.readiness.checks.image.bodyAdvisory"),
    },
  };
  const readinessLabels: IProductReadinessPanelLabels = {
    title: t("dashboard.readiness.title"),
    visible: t("dashboard.readiness.visible"),
    notVisible: t("dashboard.readiness.notVisible"),
    issueCount: t("dashboard.readiness.issueCount", {
      count: readiness.blockingCount + readiness.advisoryCount,
    }),
    pass: t("dashboard.readiness.pass"),
    fail: t("dashboard.readiness.fail"),
    advisory: t("dashboard.readiness.advisory"),
    open: t("dashboard.readiness.open"),
    checkTitles,
    checkBodies,
  };

  return (
    <div className="space-y-6">
      <ProductWorkspaceHeader product={product} locale={locale} labels={headerLabels} />
      <ProductSubNav productId={product.id} active={active} labels={subNavLabels} />
      <ProductReadinessPanel
        titleId={`product-readiness-title-${product.id}`}
        summary={readiness}
        labels={readinessLabels}
      />
      {children}
    </div>
  );
};

export default ProductWorkspaceFrame;
