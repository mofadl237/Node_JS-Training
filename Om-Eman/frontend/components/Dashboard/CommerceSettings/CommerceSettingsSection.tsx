import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { getAdminMerchantSettings } from "@/lib/server/adminMerchantSettingsQueries";
import CommerceSettingsContent from "./CommerceSettingsContent";

interface IProps {
  locale: TLocale;
}

const CommerceSettingsSection = async ({ locale }: IProps) => {
  const [result, t] = await Promise.all([getAdminMerchantSettings(), getTranslations({ locale })]);
  if (!result.ok) {
    const error = { status: result.status, code: result.code, message: "" };
    return (
      <ErrorState
        title={t("dashboard.commerce.errorTitle")}
        body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))}
      />
    );
  }
  return <CommerceSettingsContent locale={locale} settings={result.data} />;
};

export default CommerceSettingsSection;
