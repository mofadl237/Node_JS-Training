import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/Button";
import { buildAdminOrdersPath } from "@/lib/adminOrdersQuery";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { getAdminOrders } from "@/lib/server/adminOrderQueries";
import { requireEmployee } from "@/lib/server/requireEmployee";
import { canManageOrders } from "@/lib/dashboardRoles";
import BranchOrderPanel from "./Branch/BranchOrderPanel";
import type { TAdminOrderListQuery } from "@/validation/adminOrderList";
import OrdersCards from "./OrdersCards";
import OrdersTable from "./OrdersTable";
import OrdersToolbar from "./OrdersToolbar";
import { buildOrderListLabels, buildOrdersToolbarLabels } from "./ordersSectionLabels";

interface IProps {
  locale: TLocale;
  query: TAdminOrderListQuery;
}

const ORDERS_PATH = "/dashboard/orders";

const OrdersSection = async ({ locale, query }: IProps) => {
  const [result, tRoot, tOrders, employee] = await Promise.all([
    getAdminOrders(query),
    getTranslations({ locale }),
    getTranslations({ locale, namespace: "dashboard.orders" }),
    requireEmployee(),
  ]);

  if (!result.ok) {
    const error = { status: result.status, code: result.code, message: "" };
    return (
      <ErrorState
        title={tOrders("errorTitle")}
        body={tRoot(resolveAdminErrorKey(error, "dashboard.orders.errorUnexpected"))}
      />
    );
  }

  const { data, meta } = result;
  const labels = buildOrderListLabels(tOrders, tRoot);
  const toolbarLabels = buildOrdersToolbarLabels(tOrders, tRoot);
  const queryKey = buildAdminOrdersPath(query);
  const hasFilters = Boolean(
    query.q || query.status || query.paymentStatus || query.createdFrom || query.createdTo,
  );
  const isOutOfRange = Boolean(meta && meta.total > 0 && meta.page > meta.totalPages);
  const isEmpty = data.length === 0;
  const backAction = (
    <Link href={ORDERS_PATH} className={buttonVariants({ variant: "soft" })}>
      {tOrders("backToOrders")}
    </Link>
  );

  let content: ReactNode;
  if (isEmpty || isOutOfRange) {
    const title = isOutOfRange
      ? "outOfRangeTitle"
      : hasFilters
        ? "noResultsTitle"
        : "emptyTitle";
    const body = isOutOfRange
      ? "outOfRangeBody"
      : hasFilters
        ? "noResultsBody"
        : "emptyBody";
    content = (
      <EmptyState
        title={tOrders(title)}
        body={tOrders(body)}
        action={isOutOfRange || hasFilters ? backAction : undefined}
      />
    );
  } else {
    content = (
      <>
        <OrdersCards orders={data} locale={locale} labels={labels} />
        <div className="hidden lg:block">
          <OrdersTable key={`${queryKey}:table`} orders={data} locale={locale} labels={labels} />
        </div>
        {meta ? (
          <Pagination
            meta={meta}
            labels={{
              ariaLabel: tOrders("pagination.label"),
              previous: tOrders("pagination.previous"),
              next: tOrders("pagination.next"),
              pageLabel: tOrders("pagination.pageLabel", {
                page: meta.page,
                total: meta.totalPages,
              }),
            }}
          />
        ) : null}
      </>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-3xl text-ink">{tOrders("title")}</h1>
        <p className="text-ink-soft">{tOrders("subtitle")}</p>
      </header>
      {canManageOrders(employee.role) && <BranchOrderPanel />}
      <OrdersToolbar key={`${queryKey}:toolbar`} query={query} labels={toolbarLabels} />
      {content}
    </div>
  );
};

export default OrdersSection;
