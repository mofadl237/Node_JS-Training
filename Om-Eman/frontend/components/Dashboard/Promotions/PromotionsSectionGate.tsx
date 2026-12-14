import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { canManagePromotions } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { requireEmployee } from "@/lib/server/requireEmployee";
import PromotionsSection from "./PromotionsSection";

interface IProps {
  params: Promise<{ locale: string }>;
}

const PromotionsSectionGate = async ({ params }: IProps) => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const employee = await requireEmployee();
  return (
    <PromotionsSection
      locale={safeLocale}
      canEdit={canManagePromotions(employee.role)}
    />
  );
};

export default PromotionsSectionGate;
