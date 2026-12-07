import type {
  IAdminCategory,
  IAdminPackageRow,
  IAdminSubcategory,
  IReadinessCheck,
  IReadinessInput,
  IReadinessSummary,
  TReadinessCheckId,
  TReadinessCheckState,
  TReadinessSeverity,
} from "@/interface";

const SEVERITY: Record<TReadinessCheckId, TReadinessSeverity> = {
  status: "blocking",
  publishWindow: "blocking",
  package: "blocking",
  sellingPrice: "blocking",
  subcategory: "blocking",
  category: "blocking",
  image: "advisory",
};

const createCheck = (
  id: TReadinessCheckId,
  state: TReadinessCheckState,
  fixHref: string | null,
): IReadinessCheck => ({ id, state, severity: SEVERITY[id], fixHref });

const isPublishWindowOpen = (publishedAt: string | null, now: Date): boolean => {
  if (publishedAt === null) return true;
  const value = Date.parse(publishedAt);
  return Number.isFinite(value) && value <= now.getTime();
};

const hasSellingPrice = (row: IAdminPackageRow): boolean => row.sellingPrice.trim().length > 0;

const findSellablePackage = (
  packages: readonly IAdminPackageRow[],
): IAdminPackageRow | null =>
  packages.find((item) => item.isActive && item.isPublished && hasSellingPrice(item)) ?? null;

const findSubcategory = (input: IReadinessInput): IAdminSubcategory | null =>
  input.subcategories.find((item) => item.id === input.product.primarySubcategoryId) ?? null;

const findCategory = (
  categories: readonly IAdminCategory[],
  subcategory: IAdminSubcategory | null,
): IAdminCategory | null => {
  if (!subcategory) return null;
  return categories.find((item) => item.id === subcategory.categoryId) ?? null;
};

export const buildProductReadiness = (input: IReadinessInput): IReadinessSummary => {
  const now = input.now ?? new Date();
  const productPath = `/dashboard/products/${encodeURIComponent(input.product.id)}`;
  const editHref = `${productPath}/edit`;
  const packagesHref = `${productPath}/packages`;

  const sellablePackage = findSellablePackage(input.packages);
  const hasPublishedPackage = input.packages.some((item) => item.isActive && item.isPublished);
  const subcategory = findSubcategory(input);
  const category = findCategory(input.categories, subcategory);

  const checks: IReadinessCheck[] = [
    createCheck("status", input.product.status === "ACTIVE" ? "pass" : "fail", editHref),
    createCheck(
      "publishWindow",
      isPublishWindowOpen(input.product.publishedAt, now) ? "pass" : "fail",
      editHref,
    ),
    createCheck("package", hasPublishedPackage ? "pass" : "fail", packagesHref),
    createCheck("sellingPrice", sellablePackage ? "pass" : "fail", packagesHref),
    createCheck("subcategory", subcategory?.isActive === true ? "pass" : "fail", editHref),
    createCheck("category", category?.isActive === true ? "pass" : "fail", "/dashboard/categories"),
    createCheck("image", input.hasImage ? "pass" : "advisory", `${productPath}/images`),
  ];

  const blockingCount = checks.filter(
    (item) => item.severity === "blocking" && item.state === "fail",
  ).length;
  const advisoryCount = checks.filter(
    (item) => item.severity === "advisory" && item.state === "advisory",
  ).length;

  return {
    isVisible: blockingCount === 0,
    blockingCount,
    advisoryCount,
    checks,
  };
};
