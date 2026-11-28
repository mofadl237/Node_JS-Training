import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { getAdminProduct, getAdminSubcategories } from "@/lib/server/adminQueries";
import { EMPTY_PRODUCT_FORM, productToFormValues } from "@/lib/productFormValues";
import type { TProductForm } from "@/validation/adminProductForm";
import ProductForm from "./ProductForm";
import type { IProductFormLabels } from "./productFormLabels";

interface IProps {
  locale: TLocale;
  productId?: string;
}

const PRODUCTS_PATH = "/dashboard/products";

const isMissingProduct = (code: string): boolean =>
  code === "PRODUCT_NOT_FOUND" || code === "NOT_FOUND";

const ProductFormSection = async ({ locale, productId }: IProps) => {
  const productRequest = productId ? getAdminProduct(productId) : Promise.resolve(null);
  const [subcategories, product, t] = await Promise.all([
    getAdminSubcategories(),
    productRequest,
    getTranslations({ locale }),
  ]);
  const backAction = (
    <Link href={PRODUCTS_PATH} className={buttonVariants({ variant: "soft" })}>
      {t("dashboard.products.backToList")}
    </Link>
  );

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

  if (subcategories.data.length === 0) {
    return (
      <EmptyState
        title={t("dashboard.products.form.noSubcategoriesTitle")}
        body={t("dashboard.products.form.noSubcategoriesBody")}
        action={backAction}
      />
    );
  }

  let defaultValues: TProductForm = EMPTY_PRODUCT_FORM;
  if (productId && product) {
    if (!product.ok) {
      if (isMissingProduct(product.code)) {
        return (
          <EmptyState
            title={t("dashboard.products.form.notFoundTitle")}
            body={t("dashboard.products.form.notFoundBody")}
            action={backAction}
          />
        );
      }
      const error = { status: product.status, code: product.code, message: "" };
      return (
        <ErrorState
          title={t("dashboard.products.form.errorTitle")}
          body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))}
          action={backAction}
        />
      );
    }
    defaultValues = productToFormValues(product.data);
  }

  const labels: IProductFormLabels = {
    title: t(
      productId
        ? "dashboard.products.form.editTitle"
        : "dashboard.products.form.createTitle",
    ),
    subtitle: t(
      productId
        ? "dashboard.products.form.editSubtitle"
        : "dashboard.products.form.createSubtitle",
    ),
    submit: t(
      productId ? "dashboard.products.form.submitEdit" : "dashboard.products.form.submitCreate",
    ),
    cancel: t("dashboard.products.form.cancel"),
    notice: t("dashboard.products.form.notice"),
    selectSubcategory: t("dashboard.products.form.selectSubcategory"),
    slugHint: t("dashboard.products.form.slugHint"),
    slugConflict: t("dashboard.products.form.slugConflict"),
    fields: {
      nameAr: t("dashboard.products.fields.nameAr"),
      nameEn: t("dashboard.products.fields.nameEn"),
      slug: t("dashboard.products.fields.slug"),
      descriptionAr: t("dashboard.products.fields.descriptionAr"),
      descriptionEn: t("dashboard.products.fields.descriptionEn"),
      primarySubcategoryId: t("dashboard.products.fields.primarySubcategoryId"),
      productType: t("dashboard.products.fields.productType"),
      status: t("dashboard.products.fields.status"),
      brand: t("dashboard.products.fields.brand"),
      isFeatured: t("dashboard.products.fields.isFeatured"),
    },
    status: {
      DRAFT: t("dashboard.products.status.DRAFT"),
      ACTIVE: t("dashboard.products.status.ACTIVE"),
      INACTIVE: t("dashboard.products.status.INACTIVE"),
      ARCHIVED: t("dashboard.products.status.ARCHIVED"),
    },
    productType: {
      FINISHED: t("dashboard.products.productType.FINISHED"),
      PREDEFINED_BUNDLE: t("dashboard.products.productType.PREDEFINED_BUNDLE"),
    },
  };

  return (
    <ProductForm
      productId={productId}
      defaultValues={defaultValues}
      subcategories={subcategories.data}
      locale={locale}
      labels={labels}
    />
  );
};

export default ProductFormSection;
