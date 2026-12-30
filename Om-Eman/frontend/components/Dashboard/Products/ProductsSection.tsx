import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { buttonVariants } from "@/components/ui/Button";
import { resolveAdminErrorKey } from "@/lib/adminError";
import { buildAdminProductsPath, type TAdminProductsQuery } from "@/lib/adminProductsQuery";
import { canManageProducts } from "@/lib/dashboardRoles";
import type { TLocale } from "@/lib/locale";
import { getAdminProducts } from "@/lib/server/adminQueries";
import { requireEmployee } from "@/lib/server/requireEmployee";
import { buildProductStatusActionLabels } from "./productStatusActionLabels";
import ProductTable from "./ProductsTable";
import ProductsToolbar from "./ProductsToolbar";

interface IProps {
  locale: TLocale;
  query: TAdminProductsQuery;
}

const PRODUCTS_PATH = "/dashboard/products";

const ProductsSection = async ({ locale, query }: IProps) => {
  const [result, t, employee] = await Promise.all([getAdminProducts(query), getTranslations({ locale }), requireEmployee()]);

  if (!result.ok) {
    const error = { status: result.status, code: result.code, message: "" };
    const errorKey = resolveAdminErrorKey(error, "dashboard.products.errorUnexpected");
    return <ErrorState title={t("dashboard.products.errorTitle")} body={t(errorKey)} />;
  }

  const { data, meta } = result;
  const canEdit = canManageProducts(employee.role);
  const createActions = canEdit && (
    <div className="flex flex-wrap gap-2">
      <Link href={`${PRODUCTS_PATH}/new`} className={buttonVariants({ variant: "primary" })}>
        {t("builder.product")}
      </Link>
      <Link href={`${PRODUCTS_PATH}/new-bundle`} className={buttonVariants({ variant: "soft" })}>
        {t("builder.bundle")}
      </Link>
    </div>
  );
  const backAction = (
    <Link href={PRODUCTS_PATH} className={buttonVariants({ variant: "soft" })}>
      {t("dashboard.products.backToList")}
    </Link>
  );

  if (meta && meta.total > 0 && meta.page > meta.totalPages) {
    return (
      <EmptyState
        title={t("dashboard.products.outOfRangeTitle")}
        body={t("dashboard.products.outOfRangeBody")}
        action={backAction}
      />
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={t(query.q ? "dashboard.products.noResultsTitle" : "dashboard.products.emptyTitle")}
        body={t(query.q ? "dashboard.products.noResultsBody" : "dashboard.products.emptyBody")}
        action={<div className="grid justify-items-center gap-3">{createActions}{(query.q || !canEdit) && backAction}</div>}
      />
    );
  }

  const productsPath = buildAdminProductsPath(query);
  const statusActions = buildProductStatusActionLabels((key) => t(key));
  const toolbarLabels = {
    searchLabel: t("dashboard.products.toolbar.searchLabel"),
    searchPlaceholder: t("dashboard.products.toolbar.searchPlaceholder"),
    search: t("dashboard.products.toolbar.search"),
    sortByLabel: t("dashboard.products.toolbar.sortByLabel"),
    sortOrderLabel: t("dashboard.products.toolbar.sortOrderLabel"),
    sortAsc: t("dashboard.products.toolbar.sortAsc"),
    sortDesc: t("dashboard.products.toolbar.sortDesc"),
    fields: {
      nameAr: t("dashboard.products.fields.nameAr"),
      nameEn: t("dashboard.products.fields.nameEn"),
      slug: t("dashboard.products.fields.slug"),
      productType: t("dashboard.products.fields.productType"),
      status: t("dashboard.products.fields.status"),
      isFeatured: t("dashboard.products.fields.isFeatured"),
      publishedAt: t("dashboard.products.fields.publishedAt"),
      createdAt: t("dashboard.products.fields.createdAt"),
      updatedAt: t("dashboard.products.fields.updatedAt"),
    },
  };

  const tableLabels = {
    columns: {
      name: t("dashboard.products.columns.name"),
      slug: t("dashboard.products.columns.slug"),
      productType: t("dashboard.products.columns.productType"),
      status: t("dashboard.products.columns.status"),
      featured: t("dashboard.products.columns.featured"),
      publishedAt: t("dashboard.products.columns.publishedAt"),
      updatedAt: t("dashboard.products.columns.updatedAt"),
      actions: t("dashboard.products.actions.column"),
    },
    status: {
      DRAFT: t("dashboard.products.status.DRAFT"),
      ACTIVE: t("dashboard.products.status.ACTIVE"),
      INACTIVE: t("dashboard.products.status.INACTIVE"),
      ARCHIVED: t("dashboard.products.status.ARCHIVED"),
    },
    productType: {
      FINISHED: t("dashboard.products.productType.FINISHED"),
      PREDEFINED_BUNDLE: t("dashboard.products.productType.PREDEFINED_BUNDLE"),
    },
    featured: t("dashboard.products.featured"),
    notFeatured: t("dashboard.products.notFeatured"),
    notAvailable: t("dashboard.products.notAvailable"),
    edit: t("dashboard.products.form.edit"),
    statusActions,
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-3xl text-ink">{t("dashboard.products.title")}</h1>
        <p className="text-ink-soft">{t("dashboard.products.subtitle")}</p>
      </div>
      {createActions}
      <ProductsToolbar key={`${productsPath}:toolbar`} query={query} labels={toolbarLabels} />
      <ProductTable
        key={`${productsPath}:table`}
        products={data}
        locale={locale}
        labels={tableLabels}
        canEdit={canEdit}
      />
      {meta ? (
        <Pagination
          meta={meta}
          labels={{
            ariaLabel: t("dashboard.products.pagination.label"),
            previous: t("dashboard.products.pagination.previous"),
            next: t("dashboard.products.pagination.next"),
            pageLabel: t("dashboard.products.pagination.pageLabel", {
              page: meta.page,
              total: meta.totalPages,
            }),
          }}
        />
      ) : null}
    </div>
  );
};

export default ProductsSection;
