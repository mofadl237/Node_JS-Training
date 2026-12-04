import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { canManageProducts } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { requireEmployee } from "@/lib/server/requireEmployee";
import PackageFormSection from "./PackageFormSection";

interface IProps {
  params: Promise<{ locale: string; id: string; packageId?: string }>;
}

const PackageFormGate = async ({ params }: IProps) => {
  const { locale, id, packageId } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const employee = await requireEmployee();
  if (!canManageProducts(employee.role)) {
    redirect({
      href: `/dashboard/products/${encodeURIComponent(id)}/packages`,
      locale: safeLocale,
    });
  }
  return <PackageFormSection locale={safeLocale} productId={id} packageId={packageId} />;
};

export default PackageFormGate;
