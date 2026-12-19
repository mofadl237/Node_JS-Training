import { getTranslations } from "next-intl/server";
import { FaqItem } from "@/components/ECommerce/FAQ/FaqItem";

const ITEM_KEYS = [
  "quality",
  "originalFirstGrade",
  "photosMatch",
  "fresh",
  "returnDifferentQuality",
  "wrongItemShipping",
  "openedPackage",
  "returnNoReason",
  "paymentMethods",
  "governorates",
  "tracking",
  "editCancel",
  "wholesale",
  "contact",
  "whyOmEman",
] as const;

export const FaqSection = async () => {
  const t = await getTranslations("faq");

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl text-ink">{t("title")}</h1>
        <p className="text-ink-soft">{t("subtitle")}</p>
      </header>
      <div className="space-y-3">
        {ITEM_KEYS.map((key) => (
          <FaqItem
            key={key}
            question={t(`items.${key}.question`)}
            answer={t(`items.${key}.answer`)}
          />
        ))}
      </div>
    </section>
  );
};
