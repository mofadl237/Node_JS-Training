import { getTranslations } from "next-intl/server";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import type { IAdminPaymentSummary } from "@/interface/onlinePayment";
import type { TLocale } from "@/lib/locale";

interface IProps {
  data: IAdminPaymentSummary;
  locale: TLocale;
}

const columns = ["quantity", "listPrice", "unitPrice", "unitCost", "discounts", "sales", "profit", "partner", "owner"] as const;

const ProductProfits = async ({ data, locale }: IProps) => {
  const t = await getTranslations({ locale, namespace: "dashboard.profit" });
  return (
    <section className="min-w-0 space-y-3">
      <h3 className="font-display text-xl">{t("products")} ({data.currency})</h3>
      {!data.products.length ? <p className="text-sm text-ink-soft">{t("empty")}</p> : (
        <div className="max-h-96 overflow-auto rounded-md border border-ink/10">
          <Table>
            <THead>
              <TR>
                <TH>{t("product")}</TH>
                {columns.map((field) => <TH key={field} className="whitespace-nowrap">{t(field)}</TH>)}
              </TR>
            </THead>
            <TBody>
              {data.products.map((row) => (
                <TR key={[row.sku, row.name, row.unitPrice, row.unitCost, row.listPrice, row.sales].join(":")}>
                  <TD className="min-w-44 font-medium">
                    {locale === "en" ? row.nameEn || row.name : row.name}
                    <bdi className="block text-xs text-ink-soft">{row.sku}</bdi>
                  </TD>
                  {columns.map((field) => (
                    <TD key={field} className="whitespace-nowrap tabular-nums">
                      <bdi>{row[field] ?? t("unknown")}</bdi>
                    </TD>
                  ))}
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      )}
    </section>
  );
};

export default ProductProfits;
