import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { buildProductReadiness } from "@/lib/productReadiness";
import { getAdminProductImages } from "@/lib/server/adminImageQueries";
import { loadProductWorkspace } from "@/lib/server/productWorkspaceQueries";
import ProductWorkspaceFrame from "../Workspace/ProductWorkspaceFrame";
import ImagesContent, { type IImagesContentLabels } from "./ImagesContent";

interface IProps {
  locale: TLocale;
  productId: string;
  canEdit: boolean;
}

const PRODUCTS_PATH = "/dashboard/products";
const isMissingProduct = (code: string): boolean =>
  code === "PRODUCT_NOT_FOUND" || code === "NOT_FOUND" || code === "VALIDATION_ERROR";

const ImagesSection = async ({ locale, productId, canEdit }: IProps) => {
  const [workspace, imagesResult, t] = await Promise.all([
    loadProductWorkspace(productId),
    getAdminProductImages(productId),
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
    return <ErrorState title={t("dashboard.images.errorTitle")} body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))} action={backAction} />;
  }

  if (!imagesResult.ok) {
    const error = { status: imagesResult.status, code: imagesResult.code, message: "" };
    return <ErrorState title={t("dashboard.images.errorTitle")} body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))} action={backAction} />;
  }

  const readiness = buildProductReadiness({
    product: workspace.data.product,
    packages: workspace.data.packages,
    subcategories: workspace.data.subcategories,
    categories: workspace.data.categories,
    hasImage: imagesResult.data.items.length > 0,
    now: new Date(),
  });

  const labels: IImagesContentLabels = {
    title: t("dashboard.images.title"),
    add: t("dashboard.images.add"),
    emptyTitle: t("dashboard.images.emptyTitle"),
    emptyBody: t("dashboard.images.emptyBody"),
    primary: t("dashboard.images.primary"),
    demo: t("dashboard.images.demo"),
    makePrimary: t("dashboard.images.makePrimary"),
    edit: t("dashboard.images.edit"),
    delete: t("dashboard.images.delete"),
    moveUp: t("dashboard.images.moveUp"),
    moveDown: t("dashboard.images.moveDown"),
    replace: t("dashboard.images.replace"),
    retry: t("dashboard.images.retry"),
    dropHint: t("dashboard.images.dropHint"),
    dropHintFormats: t("dashboard.images.dropHintFormats"),
    uploading: t("dashboard.images.uploading"),
    saving: t("dashboard.images.saving"),
    saved: t("dashboard.images.saved"),
    failed: t("dashboard.images.failed"),
    altAr: t("dashboard.images.altAr"),
    altEn: t("dashboard.images.altEn"),
    altHelp: t("dashboard.images.altHelp"),
    save: t("dashboard.images.save"),
    cancel: t("dashboard.images.cancel"),
    deleteTitle: t("dashboard.images.deleteTitle"),
    deleteBody: t("dashboard.images.deleteBody"),
    deleteConfirm: t("dashboard.images.deleteConfirm"),
    readOnly: t("dashboard.images.readOnly"),
    truncated: t("dashboard.images.truncated"),
    progressLabel: t("dashboard.images.progressLabel"),
    statusQueued: t("dashboard.images.status.queued"),
    statusSigning: t("dashboard.images.status.signing"),
    statusUploading: t("dashboard.images.status.uploading"),
    statusSaving: t("dashboard.images.status.saving"),
    statusDone: t("dashboard.images.status.done"),
    statusError: t("dashboard.images.status.error"),
  };

  return (
    <ProductWorkspaceFrame product={workspace.data.product} locale={locale} active="images" readiness={readiness}>
      <ImagesContent productId={productId} images={imagesResult.data.items} isTruncated={imagesResult.data.isTruncated} canEdit={canEdit} labels={labels} />
    </ProductWorkspaceFrame>
  );
};

export default ImagesSection;
