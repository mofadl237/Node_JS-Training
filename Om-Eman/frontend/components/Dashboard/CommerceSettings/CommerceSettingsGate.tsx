import { getTranslations, setRequestLocale } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { routing } from "@/i18n/routing";
import { canManageCommerceSettings } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { requireEmployee } from "@/lib/server/requireEmployee";
import CommerceSettingsSection from "./CommerceSettingsSection";

interface IProps {
  params: Promise<{ locale: string }>;
}

// STAFF never reaches the backend: the nav hides the page and this gate renders
// a translated notice. The backend (OWNER/ADMIN only) stays the real authority.
const CommerceSettingsGate = async ({ params }: IProps) => {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const employee = await requireEmployee();
  if (!canManageCommerceSettings(employee.role)) {
    const t = await getTranslations({ locale: safeLocale });
    return (
      <ErrorState
        title={t("dashboard.commerce.forbiddenTitle")}
        body={t("dashboard.commerce.forbiddenBody")}
      />
    );
  }
  return <CommerceSettingsSection locale={safeLocale} />;
};

export default CommerceSettingsGate;
