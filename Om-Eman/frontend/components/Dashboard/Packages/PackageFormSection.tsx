import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import {
  EMPTY_PACKAGE_FORM,
  packageToFormValues,
} from "@/lib/packageFormValues";
import { buildProductReadiness } from "@/lib/productReadiness";
import { getAdminPackageById } from "@/lib/server/adminPackageQueries";
import { loadProductWorkspace } from "@/lib/server/productWorkspaceQueries";
import type { TPackageForm } from "@/validation/adminPackageForm";
import ProductWorkspaceFrame from "../Products/Workspace/ProductWorkspaceFrame";
import PackageForm from "./Form/PackageForm";
import { buildPackageFormLabels } from "./packageFormLabels";

interface IProps {
  locale: TLocale;
  productId: string;
  packageId?: string;
}

const isMissingPackage = (code: string): boolean =>
  code === "PACKAGE_NOT_FOUND" || code === "PRODUCTPACKAGE_NOT_FOUND" || code === "NOT_FOUND";

const PackageFormSection = async ({ locale, productId, packageId }: IProps) => {
  const t = await getTranslations({ locale });
  const labels = buildPackageFormLabels((key) => t(key), Boolean(packageId));
  const packagesHref = `/dashboard/products/${encodeURIComponent(productId)}/packages`;
  const backAction = (
    <Link href={packagesHref} className={buttonVariants({ variant: "soft" })}>
      {labels.back}
    </Link>
  );

  const workspace = await loadProductWorkspace(productId);
  if (!workspace.ok) {
    const key = resolveAdminErrorKey(
      { status: workspace.status, code: workspace.code, message: "" },
      "dashboard.products.errorUnexpected",
    );
    return (
      <ErrorState title={labels.errorTitle} body={t(key)} action={backAction} />
    );
  }

  let defaultValues: TPackageForm = { ...EMPTY_PACKAGE_FORM, productId };
  if (packageId) {
    const result = await getAdminPackageById(packageId);
    if (!result.ok || result.data.productId !== productId) {
      if (!result.ok && !isMissingPackage(result.code)) {
        const key = resolveAdminErrorKey(
          { status: result.status, code: result.code, message: "" },
          "dashboard.products.errorUnexpected",
        );
        return <ErrorState title={labels.errorTitle} body={t(key)} action={backAction} />;
      }
      return (
        <EmptyState
          title={labels.notFoundTitle}
          body={labels.notFoundBody}
          action={backAction}
        />
      );
    }
    defaultValues = packageToFormValues(result.data);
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

  return (
    <ProductWorkspaceFrame
      product={data.product}
      locale={locale}
      active="packages"
      readiness={readiness}
    >
      <PackageForm
        productId={productId}
        packageId={packageId}
        defaultValues={defaultValues}
        labels={labels}
        currency={t("common.currencyEgp")}
      />
    </ProductWorkspaceFrame>
  );
};

export default PackageFormSection;
