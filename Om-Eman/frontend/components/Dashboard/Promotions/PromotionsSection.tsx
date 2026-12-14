import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { getAdminPromotionsOverview } from "@/lib/server/adminPromotionQueries";
import PromotionsContent from "./PromotionsContent";

interface IProps {
  locale: TLocale;
  canEdit: boolean;
}

const PromotionsSection = async ({ locale, canEdit }: IProps) => {
  const [result, t] = await Promise.all([
    getAdminPromotionsOverview(),
    getTranslations({ locale }),
  ]);
  if (!result.ok) {
    const error = { status: result.status, code: result.code, message: "" };
    return (
      <ErrorState
        title={t("dashboard.promotions.errorTitle")}
        body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))}
      />
    );
  }
  return (
    <PromotionsContent
      locale={locale}
      canEdit={canEdit}
      promotions={result.data.promotions}
      coupons={result.data.coupons}
    />
  );
};

export default PromotionsSection;
