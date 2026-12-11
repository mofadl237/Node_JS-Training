"use client";

import { useTranslations } from "next-intl";
import type { IMerchantSettingState, TMerchantSettingKey } from "@/interface";
import { storedIncentivePart } from "@/lib/commerceSettings/readStored";
import type { TLocale } from "@/lib/locale";
import IncentiveForm from "./IncentiveForm";
import ProductFreeShippingForm from "./ProductFreeShippingForm";
import SettingSection from "./SettingSection";
import ThresholdForm from "./ThresholdForm";

interface IProps {
  locale: TLocale;
  settings: IMerchantSettingState[];
}

const missingState = (key: TMerchantSettingKey): IMerchantSettingState => ({
  key,
  id: null,
  status: "MISSING",
  enforcement: "ENFORCED_IN_CHECKOUT",
  value: null,
  parts: key === "ONLINE_PAYMENT_INCENTIVES" ? { product: "MISSING", shipping: "MISSING" } : null,
  configVersion: null,
  updatedAt: null,
});

const CommerceSettingsContent = ({ locale, settings }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.commerce");
  const find = (key: TMerchantSettingKey): IMerchantSettingState =>
    settings.find((setting) => setting.key === key) ?? missingState(key);
  const incentives = find("ONLINE_PAYMENT_INCENTIVES");
  const threshold = find("FREE_SHIPPING_THRESHOLD");
  const productFree = find("PRODUCT_FREE_SHIPPING");
  const meta = (setting: IMerchantSettingState) => ({
    configVersion: setting.configVersion,
    updatedAt: setting.updatedAt,
    locale,
  });

  // 2- handlers

  // 3- render
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-3xl text-ink">{t("title")}</h1>
        <p className="text-ink-soft">{t("subtitle")}</p>
        <p className="text-sm text-ink-soft">{t("applyNote")}</p>
      </header>

      <SettingSection
        title={t("sections.product.title")}
        description={t("sections.product.description")}
        status={incentives.parts?.product ?? incentives.status}
        {...meta(incentives)}
      >
        <IncentiveForm
          key={JSON.stringify(storedIncentivePart(incentives.value, "product") ?? null)}
          kind="product"
          setting={incentives}
          locale={locale}
        />
      </SettingSection>

      <SettingSection
        title={t("sections.shipping.title")}
        description={t("sections.shipping.description")}
        status={incentives.parts?.shipping ?? incentives.status}
        {...meta(incentives)}
      >
        <IncentiveForm
          key={JSON.stringify(storedIncentivePart(incentives.value, "shipping") ?? null)}
          kind="shipping"
          setting={incentives}
          locale={locale}
        />
      </SettingSection>

      <SettingSection
        title={t("sections.threshold.title")}
        description={t("sections.threshold.description")}
        status={threshold.status}
        {...meta(threshold)}
      >
        <ThresholdForm key={JSON.stringify(threshold.value ?? null)} setting={threshold} />
      </SettingSection>

      <SettingSection
        title={t("sections.productFree.title")}
        description={t("sections.productFree.description")}
        status={productFree.status}
        {...meta(productFree)}
      >
        <ProductFreeShippingForm
          key={JSON.stringify(productFree.value ?? null)}
          setting={productFree}
          locale={locale}
        />
      </SettingSection>
    </div>
  );
};

export default CommerceSettingsContent;
