import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ErrorState } from "@/components/shared/ErrorState";
import { routing } from "@/i18n/routing";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { canManageOrders } from "@/lib/dashboardRoles";
import { isLocale } from "@/lib/locale";
import { getAdminOrder } from "@/lib/server/adminOrderQueries";
import { requireEmployee } from "@/lib/server/requireEmployee";
import OrderMutationScope from "./Actions/OrderMutationScope";
import OrderDetailContent from "./OrderDetailContent";

interface IProps {
  params: Promise<{ locale: string; id: string }>;
}

const OrderDetailSection = async ({ params }: IProps) => {
  const [{ locale, id }, employee] = await Promise.all([params, requireEmployee()]);
  const safeLocale = isLocale(locale) ? locale : routing.defaultLocale;
  setRequestLocale(safeLocale);
  const [result, tRoot, tOrders] = await Promise.all([
    getAdminOrder(id),
    getTranslations({ locale: safeLocale }),
    getTranslations({ locale: safeLocale, namespace: "dashboard.orders" }),
  ]);

  if (!result.ok) {
    if (result.status === 404 || result.status === 400) notFound();
    const error = { status: result.status, code: result.code, message: "" };
    return (
      <ErrorState
        title={tOrders("detailErrorTitle")}
        body={tRoot(resolveAdminErrorKey(error, "dashboard.orders.errorUnexpected"))}
      />
    );
  }

  const content = (
    <OrderDetailContent
      locale={safeLocale}
      view={result.data}
      role={employee.role}
    />
  );
  return canManageOrders(employee.role) ? (
    <OrderMutationScope key={id}>{content}</OrderMutationScope>
  ) : content;
};

export default OrderDetailSection;
