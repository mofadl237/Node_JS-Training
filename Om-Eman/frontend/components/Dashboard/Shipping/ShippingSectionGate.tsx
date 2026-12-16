import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { canManageShipping } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { requireEmployee } from "@/lib/server/requireEmployee";
import ShippingSection from "./ShippingSection";

interface IProps {
  params: Promise<{ locale: string }>;
}

const ShippingSectionGate = async ({ params }: IProps) => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const employee = await requireEmployee();
  return (
    <ShippingSection
      locale={safeLocale}
      canEdit={canManageShipping(employee.role)}
      canEditPricing={employee.role === "OWNER"}
    />
  );
};

export default ShippingSectionGate;
