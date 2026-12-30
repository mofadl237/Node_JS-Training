import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { productToFormValues } from "@/lib/productFormValues";
import CatalogBuilder from "../Builder/CatalogBuilder";
import { adminFetch } from "@/lib/server/adminFetch";
import { partRows } from "@/validation/catalogBuild";
import { buildProductReadiness } from "@/lib/productReadiness";
import { getAdminCategories, getAdminSubcategories } from "@/lib/server/adminQueries";
import { loadProductWorkspace } from "@/lib/server/productWorkspaceQueries";
import type { TProductForm } from "@/validation/adminProductForm";
import ProductWorkspaceFrame from "../Workspace/ProductWorkspaceFrame";
import ProductForm from "./ProductForm";
import { buildProductFormLabels } from "./productFormLabels";

interface IProps {
  bundle: boolean;
  owner: boolean;
  locale: TLocale;
  productId?: string;
}

const PRODUCTS_PATH = "/dashboard/products";

const isMissingProduct = (code: string): boolean =>
  code === "PRODUCT_NOT_FOUND" || code === "NOT_FOUND" || code === "VALIDATION_ERROR";

const ProductFormSection = async ({ locale, productId, bundle, owner }: IProps) => {
  const t = await getTranslations({ locale });
  const labels = buildProductFormLabels((key) => t(key), Boolean(productId));
  const backAction = (
    <Link href={PRODUCTS_PATH} className={buttonVariants({ variant: "soft" })}>
      {t("dashboard.products.backToList")}
    </Link>
  );

  if (!productId) {
    const [subcategories, categories] = await Promise.all([getAdminSubcategories(), getAdminCategories()]);
    if (!subcategories.ok) {
      const error = { status: subcategories.status, code: subcategories.code, message: "" };
      return (
        <ErrorState
          title={t("dashboard.products.form.errorTitle")}
          body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))}
          action={backAction}
        />
      );
    }
    if (!categories.ok) {
      const error = { status: categories.status, code: categories.code, message: "" };
      return (
        <ErrorState
          title={t("dashboard.products.form.errorTitle")}
          body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))}
          action={backAction}
        />
      );
    }
    if (subcategories.data.length === 0) {
      return (
        <EmptyState
          title={t("dashboard.products.form.noSubcategoriesTitle")}
          body={t("dashboard.products.form.noSubcategoriesBody")}
          action={backAction}
        />
      );
    }
    return (
      <CatalogBuilder owner={owner} bundle={bundle} subcategories={subcategories.data} categories={categories.data} />
    );
  }

  const workspace = await loadProductWorkspace(productId);
  if (!workspace.ok) {
    if (isMissingProduct(workspace.code)) {
      return (
        <EmptyState
          title={t("dashboard.products.form.notFoundTitle")}
          body={t("dashboard.products.form.notFoundBody")}
          action={backAction}
        />
      );
    }
    const error = { status: workspace.status, code: workspace.code, message: "" };
    return (
      <ErrorState
        title={t("dashboard.products.form.errorTitle")}
        body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))}
        action={backAction}
      />
    );
  }

  const { data } = workspace;
  if (data.subcategories.length === 0) {
    return (
      <EmptyState
        title={t("dashboard.products.form.noSubcategoriesTitle")}
        body={t("dashboard.products.form.noSubcategoriesBody")}
        action={backAction}
      />
    );
  }

  const readiness = buildProductReadiness({
    product: data.product,
    packages: data.packages,
    subcategories: data.subcategories,
    categories: data.categories,
    hasImage: data.hasImage,
    now: new Date(),
  });
  const defaultValues: TProductForm = productToFormValues(data.product);
  const parts = data.product.productType === "PREDEFINED_BUNDLE"
    ? await adminFetch(`products/builder/parts?bundleId=${encodeURIComponent(productId)}`, partRows) : null;

  return (
    <ProductWorkspaceFrame
      product={data.product}
      locale={locale}
      active="details"
      readiness={readiness}
    >
      {parts && (parts.ok ? <CatalogBuilder key={`${productId}:${data.packages.map(p => p.updatedAt).join()}`} bundle owner={owner} bundleId={productId}
        initial={parts.data} price={data.packages.find(p => p.bundleSlot !== 2)?.sellingPrice ?? ""}
        secondPrice={data.packages.find(p => p.bundleSlot === 2)?.sellingPrice ?? ""} /> : <p role="alert">{t("builder.failed")}</p>)}
      <ProductForm
        productId={productId}
        defaultValues={defaultValues}
        subcategories={data.subcategories}
        categories={data.categories}
        locale={locale}
        labels={labels}
      />
    </ProductWorkspaceFrame>
  );
};

export default ProductFormSection;
