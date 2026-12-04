import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { buildProductReadiness } from "@/lib/productReadiness";
import { loadProductWorkspace } from "@/lib/server/productWorkspaceQueries";
import ProductWorkspaceFrame from "../Workspace/ProductWorkspaceFrame";
import PackagesContent, { type IPackagesContentLabels } from "./PackagesContent";

interface IProps {
  locale: TLocale;
  productId: string;
  canEdit: boolean;
}

const PRODUCTS_PATH = "/dashboard/products";

const isMissingProduct = (code: string): boolean =>
  code === "PRODUCT_NOT_FOUND" || code === "NOT_FOUND" || code === "VALIDATION_ERROR";

const PackagesSection = async ({ locale, productId, canEdit }: IProps) => {
  const [workspace, t] = await Promise.all([
    loadProductWorkspace(productId),
    getTranslations({ locale }),
  ]);

  const backAction = (
    <Link href={PRODUCTS_PATH} className={buttonVariants({ variant: "soft" })}>
      {t("dashboard.products.backToList")}
    </Link>
  );

  if (!workspace.ok) {
    if (isMissingProduct(workspace.code)) {
      return (
        <EmptyState
          title={t("dashboard.packages.notFoundTitle")}
          body={t("dashboard.packages.notFoundBody")}
          action={backAction}
        />
      );
    }
    const error = { status: workspace.status, code: workspace.code, message: "" };
    return (
      <ErrorState
        title={t("dashboard.packages.errorTitle")}
        body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))}
        action={backAction}
      />
    );
  }

  const { data } = workspace;
  const readiness = buildProductReadiness({
    product: data.product,
    packages: data.packages,
    subcategories: data.subcategories,
    categories: data.categories,
    hasImage: data.hasImage,
    now: new Date(),
  });
  const labels: IPackagesContentLabels = {
    columns: {
      sku: t("dashboard.packages.columns.sku"),
      name: t("dashboard.packages.columns.name"),
      size: t("dashboard.packages.columns.size"),
      price: t("dashboard.packages.columns.price"),
      visibility: t("dashboard.packages.columns.visibility"),
      stock: t("dashboard.packages.columns.stock"),
      updatedAt: t("dashboard.packages.columns.updatedAt"),
      actions: t("dashboard.packages.columns.actions"),
    },
    states: {
      active: t("dashboard.packages.states.active"),
      inactive: t("dashboard.packages.states.inactive"),
      published: t("dashboard.packages.states.published"),
      unpublished: t("dashboard.packages.states.unpublished"),
      inStock: t("dashboard.packages.states.inStock"),
      outOfStock: t("dashboard.packages.states.outOfStock"),
    },
    sizeUnits: {
      G: t("dashboard.packages.sizeUnits.G"),
      KG: t("dashboard.packages.sizeUnits.KG"),
      ML: t("dashboard.packages.sizeUnits.ML"),
      L: t("dashboard.packages.sizeUnits.L"),
      PIECE: t("dashboard.packages.sizeUnits.PIECE"),
      PACK: t("dashboard.packages.sizeUnits.PACK"),
      OTHER: t("dashboard.packages.sizeUnits.OTHER"),
    },
    edit: t("dashboard.packages.actions.edit"),
    show: t("dashboard.packages.actions.show"),
    hide: t("dashboard.packages.actions.hide"),
    markInStock: t("dashboard.packages.actions.markInStock"),
    markOutOfStock: t("dashboard.packages.actions.markOutOfStock"),
    confirmHideTitle: t("dashboard.packages.actions.confirmHideTitle"),
    confirmHideBody: t("dashboard.packages.actions.confirmHideBody"),
    confirm: t("dashboard.packages.actions.confirm"),
    cancel: t("dashboard.packages.actions.cancel"),
    readOnly: t("dashboard.packages.actions.readOnly"),
    addPackage: t("dashboard.packages.actions.addPackage"),
    bundleLimit: t("dashboard.packages.actions.bundleLimit"),
    currency: t("common.currencyEgp"),
    notAvailable: t("dashboard.products.notAvailable"),
    tableCaption: t("dashboard.packages.tableCaption"),
    emptyTitle: t("dashboard.packages.emptyTitle"),
    emptyBody: t("dashboard.packages.emptyBody"),
    truncated: t("dashboard.packages.truncated"),
    bundleNote: t("dashboard.packages.bundleNote"),
  };

  return (
    <ProductWorkspaceFrame
      product={data.product}
      locale={locale}
      active="packages"
      readiness={readiness}
    >
      <PackagesContent
        product={data.product}
        packages={data.packages}
        packagesTruncated={data.packagesTruncated}
        locale={locale}
        labels={labels}
        canEdit={canEdit}
      />
    </ProductWorkspaceFrame>
  );
};

export default PackagesSection;
