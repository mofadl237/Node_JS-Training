import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { canManageProducts } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { requireEmployee } from "@/lib/server/requireEmployee";
import CategoriesSection from "./CategoriesSection";

interface IProps { params: Promise<{ locale: string }>; }
const CategoriesSectionGate = async ({ params }: IProps) => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const employee = await requireEmployee();
  return <CategoriesSection locale={safeLocale} canEdit={canManageProducts(employee.role)} />;
};
export default CategoriesSectionGate;
