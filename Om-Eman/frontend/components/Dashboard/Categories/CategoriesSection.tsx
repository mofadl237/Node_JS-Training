import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { getAdminCategoryTree } from "@/lib/server/adminCatalogQueries";
import CategoriesContent from "./CategoriesContent";

interface IProps { locale: TLocale; canEdit: boolean; }
const CategoriesSection = async ({ locale, canEdit }: IProps) => {
  const [result, t] = await Promise.all([getAdminCategoryTree(), getTranslations({ locale })]);
  if (!result.ok) {
    const error = { status: result.status, code: result.code, message: "" };
    return <ErrorState title={t("dashboard.categories.errorTitle")} body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))} />;
  }
  return <CategoriesContent locale={locale} canEdit={canEdit} categories={result.data.categories} subcategories={result.data.subcategories} />;
};
export default CategoriesSection;
