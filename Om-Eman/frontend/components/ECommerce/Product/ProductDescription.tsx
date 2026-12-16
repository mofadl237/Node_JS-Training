import { getTranslations } from "next-intl/server";
import { productDescriptionHtml } from "@/lib/server/productDescription";

interface IProps {
  description: string;
}

export default async function ProductDescription({ description }: IProps) {
  const html = productDescriptionHtml(description);
  if (!html.trim()) return null;
  const t = await getTranslations("productDetail");

  return (
    <section className="space-y-3 border-t border-ink/10 pt-5">
      <h2 className="font-display text-xl text-ink">{t("descriptionTitle")}</h2>
      <div
        dir="auto"
        className="product-description whitespace-pre-line leading-8 text-ink-soft [overflow-wrap:anywhere]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </section>
  );
}
