import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { canManageProducts } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { requireEmployee } from "@/lib/server/requireEmployee";
import ImagesSection from "./ImagesSection";

interface IProps {
  params: Promise<{ locale: string; id: string }>;
}

const ImagesSectionGate = async ({ params }: IProps) => {
  const { locale, id } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const employee = await requireEmployee();
  return <ImagesSection locale={safeLocale} productId={id} canEdit={canManageProducts(employee.role)} />;
};

export default ImagesSectionGate;
