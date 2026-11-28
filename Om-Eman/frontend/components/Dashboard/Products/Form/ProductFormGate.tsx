import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { canManageProducts } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { requireEmployee } from "@/lib/server/requireEmployee";
import ProductFormSection from "./ProductFormSection";

interface IProps {
  params: Promise<{ locale: string; id?: string }>;
}

const ProductFormGate = async ({ params }: IProps) => {
  const { locale, id } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const employee = await requireEmployee();
  if (!canManageProducts(employee.role)) {
    redirect({ href: "/dashboard/products", locale: safeLocale });
  }
  return <ProductFormSection locale={safeLocale} productId={id} />;
};

export default ProductFormGate;
