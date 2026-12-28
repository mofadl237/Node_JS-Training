import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { getAdminPromotionsOverview } from "@/lib/server/adminPromotionQueries";
import { getAdminShippingOverview } from "@/lib/server/adminShippingQueries";
import ShippingContent from "./ShippingContent";

interface IProps {
  locale: TLocale;
  canEdit: boolean;
  canEditPricing: boolean;
}

const ShippingSection = async ({ locale, canEdit, canEditPricing }: IProps) => {
  const [result, promoResult, t] = await Promise.all([
    getAdminShippingOverview(),
    getAdminPromotionsOverview(),
    getTranslations({ locale }),
  ]);
  if (!result.ok) {
    const error = { status: result.status, code: result.code, message: "" };
    return (
      <ErrorState
        title={t("dashboard.shipping.errorTitle")}
        body={t(resolveAdminErrorKey(error, "dashboard.products.errorUnexpected"))}
      />
    );
  }
  const promotions = promoResult.ok ? promoResult.data.promotions : [];
  const coupons = promoResult.ok ? promoResult.data.coupons : [];
  return (
    <ShippingContent
      locale={locale}
      canEdit={canEdit}
      canEditPricing={canEditPricing}
      carriers={result.data.carriers}
      tariffs={result.data.tariffs}
      promotions={promotions}
      coupons={coupons}
    />
  );
};

export default ShippingSection;
