import { getTranslations } from "next-intl/server";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import type { IOrderItem } from "@/interface";
import type { TLocale } from "@/lib/locale";
import { orderItemName, orderPackageName } from "@/lib/orderFormat";
import { formatPriceAmount } from "@/lib/price";
import OrderSectionCard from "./OrderSectionCard";

interface IProps {
  locale: TLocale;
  items: IOrderItem[];
}

const OrderItemsTable = async ({ locale, items }: IProps) => {
  const [t, tRoot] = await Promise.all([
    getTranslations({ locale, namespace: "dashboard.orders" }),
    getTranslations({ locale }),
  ]);
  const currency = tRoot("common.currencyEgp");

  return (
    <OrderSectionCard title={t("sections.items")}>
      {items.length === 0 ? (
        <p className="text-sm text-ink-soft">{t("items.empty")}</p>
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <THead>
                <TR>
                  <TH>{t("items.product")}</TH>
                  <TH>{t("items.sku")}</TH>
                  <TH>{t("items.quantity")}</TH>
                  <TH>{t("items.unitPrice")}</TH>
                  <TH>{t("items.discount")}</TH>
                  <TH>{t("items.tax")}</TH>
                  <TH>{t("items.lineTotal")}</TH>
                </TR>
              </THead>
              <TBody>
                {items.map((item) => {
                  const packageName = orderPackageName(locale, item);
                  return (
                    <TR key={item.id}>
                      <TD>
                        <span className="font-semibold">{orderItemName(locale, item)}</span>
                        {packageName ? (
                          <span className="block text-xs text-ink-soft">
                            {t("items.package")}: {packageName}
                          </span>
                        ) : null}
                      </TD>
                      <TD className="text-ink-soft" dir="ltr">{item.skuSnapshot}</TD>
                      <TD>{item.quantity}</TD>
                      <TD className="whitespace-nowrap">
                        {formatPriceAmount(item.unitPrice)} {currency}
                      </TD>
                      <TD className="whitespace-nowrap">
                        {formatPriceAmount(item.discountAmount)} {currency}
                      </TD>
                      <TD className="whitespace-nowrap">
                        {formatPriceAmount(item.taxAmount)} {currency}
                      </TD>
                      <TD className="whitespace-nowrap font-semibold">
                        {formatPriceAmount(item.lineTotal)} {currency}
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          </div>
          <ul className="space-y-3 md:hidden">
            {items.map((item) => {
              const packageName = orderPackageName(locale, item);
              return (
                <li key={item.id} className="space-y-1 rounded-sm border border-ink/10 p-3 text-sm">
                  <p className="font-semibold text-ink">{orderItemName(locale, item)}</p>
                  {packageName ? (
                    <p className="text-xs text-ink-soft">
                      {t("items.package")}: {packageName}
                    </p>
                  ) : null}
                  <p className="text-xs text-ink-soft" dir="ltr">{item.skuSnapshot}</p>
                  <p className="text-ink-soft">
                    {item.quantity} × {formatPriceAmount(item.unitPrice)} {currency}
                  </p>
                  <p className="font-semibold text-ink">
                    {t("items.lineTotal")}: {formatPriceAmount(item.lineTotal)} {currency}
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-ink-soft">{t("items.snapshotNote")}</p>
        </>
      )}
    </OrderSectionCard>
  );
};

export default OrderItemsTable;
