export type TDashboardRouteLabelKey =
  | "home"
  | "products"
  | "packages"
  | "categories"
  | "settings"
  | "images"
  | "orders"
  | "payments"
  | "newProduct"
  | "editProduct"
  | "newPackage"
  | "editPackage";

export interface IDashboardRoutePatternSegment {
  literal?: string;
  isParam?: boolean;
  labelKey: TDashboardRouteLabelKey;
  hidden?: boolean;
}

export interface IDashboardRoutePattern {
  segments: readonly IDashboardRoutePatternSegment[];
}

const dashboard: IDashboardRoutePatternSegment = { literal: "dashboard", labelKey: "home" };
const products: IDashboardRoutePatternSegment = { literal: "products", labelKey: "products" };
const packages: IDashboardRoutePatternSegment = { literal: "packages", labelKey: "packages" };
const productId: IDashboardRoutePatternSegment = { isParam: true, labelKey: "products", hidden: true };
const packageId: IDashboardRoutePatternSegment = { isParam: true, labelKey: "packages", hidden: true };
const orderId: IDashboardRoutePatternSegment = { isParam: true, labelKey: "orders", hidden: true };

export const DASHBOARD_ROUTE_PATTERNS: readonly IDashboardRoutePattern[] = [
  {
    segments: [
      dashboard,
      products,
      productId,
      packages,
      packageId,
      { literal: "edit", labelKey: "editPackage" },
    ],
  },
  {
    segments: [dashboard, products, productId, packages, { literal: "new", labelKey: "newPackage" }],
  },
  { segments: [dashboard, products, productId, packages] },
  { segments: [dashboard, products, productId, { literal: "images", labelKey: "images" }] },
  { segments: [dashboard, products, productId, { literal: "edit", labelKey: "editProduct" }] },
  { segments: [dashboard, products, { literal: "new", labelKey: "newProduct" }] },
  { segments: [dashboard, products] },
  { segments: [dashboard, { literal: "categories", labelKey: "categories" }] },
  { segments: [dashboard, { literal: "orders", labelKey: "orders" }, orderId] },
  { segments: [dashboard, { literal: "orders", labelKey: "orders" }] },
  { segments: [dashboard, { literal: "payments", labelKey: "payments" }] },
  { segments: [dashboard, { literal: "settings", labelKey: "settings" }] },
  { segments: [dashboard] },
];

export const matchDashboardRoutePattern = (
  segments: readonly string[],
): IDashboardRoutePattern | null =>
  DASHBOARD_ROUTE_PATTERNS.find(
    (pattern) =>
      pattern.segments.length === segments.length &&
      pattern.segments.every(
        (segment, index) => segment.isParam || segment.literal === segments[index],
      ),
  ) ?? null;
