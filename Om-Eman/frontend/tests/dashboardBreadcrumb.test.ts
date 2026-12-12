import { describe, expect, it } from "vitest";
import {
  buildDashboardBreadcrumbs,
  type IDashboardBreadcrumbLabels,
} from "@/lib/dashboardBreadcrumb";

const labels: IDashboardBreadcrumbLabels = {
  home: "Home",
  page: "Page",
  products: "Products",
  packages: "Packages",
  categories: "Categories",
  settings: "Settings",
  images: "Images",
  orders: "Orders",
  payments: "Payments",
  newProduct: "New product",
  editProduct: "Edit product",
  newPackage: "New package",
  editPackage: "Edit package",
};

const segmentLabels = new Map([
  ["orders", "Orders"],
  ["customers", "Customers"],
]);

const lastLabel = (pathname: string): string => {
  const items = buildDashboardBreadcrumbs(pathname, segmentLabels, labels);
  return items[items.length - 1]?.label ?? "";
};

describe("buildDashboardBreadcrumbs", () => {
  it("uses package context for new and edit routes", () => {
    expect(lastLabel("/dashboard/products/prod-123/packages/new")).toBe("New package");
    expect(lastLabel("/dashboard/products/prod-123/packages/pkg-123/edit")).toBe("Edit package");
  });

  it("uses product context for new and edit routes", () => {
    expect(lastLabel("/dashboard/products/new")).toBe("New product");
    expect(lastLabel("/dashboard/products/prod-123/edit")).toBe("Edit product");
  });

  it("supports images, categories, settings, orders and payments routes", () => {
    expect(lastLabel("/dashboard/products/prod-123/images")).toBe("Images");
    expect(lastLabel("/dashboard/categories")).toBe("Categories");
    expect(lastLabel("/dashboard/settings")).toBe("Settings");
    expect(lastLabel("/dashboard/orders")).toBe("Orders");
    expect(lastLabel("/dashboard/payments")).toBe("Payments");
  });

  it("hides product, package and order ids", () => {
    const items = buildDashboardBreadcrumbs(
      "/dashboard/products/prod-123/packages/pkg-123/edit",
      segmentLabels,
      labels,
    );

    expect(items.map((item) => item.label)).toEqual(["Home", "Products", "Packages", "Edit package"]);
    expect(items.map((item) => item.href)).not.toContain("/dashboard/products/prod-123");
    expect(items.at(-1)?.isLast).toBe(true);
  });

  it("keeps the order list as the visible order detail crumb", () => {
    const items = buildDashboardBreadcrumbs("/dashboard/orders/order-123", segmentLabels, labels);
    expect(items.map((item) => item.label)).toEqual(["Home", "Orders"]);
    expect(items.at(-1)?.href).toBe("/dashboard/orders");
  });

  it("falls back to segment labels for unknown routes", () => {
    expect(lastLabel("/dashboard/orders")).toBe("Orders");
    expect(lastLabel("/dashboard/customers/unknown")).toBe("Page");
  });
});
