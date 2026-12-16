import { getTranslations } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { getAdminShippingOverview } from "@/lib/server/adminShippingQueries";
import ShippingContent from "./ShippingContent";

interface IProps {
  locale: TLocale;
  canEdit: boolean;
  canEditPricing: boolean;
}

const ShippingSection = async ({ locale, canEdit, canEditPricing }: IProps) => {
  const [result, t] = await Promise.all([
    getAdminShippingOverview(),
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
  return (
    <ShippingContent
      canEdit={canEdit}
      canEditPricing={canEditPricing}
      carriers={result.data.carriers}
      tariffs={result.data.tariffs}
    />
  );
};

export default ShippingSection;
