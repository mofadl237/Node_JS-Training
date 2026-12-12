import { CreditCard, FileText, LayoutDashboard, Package, ShoppingCart, SlidersHorizontal, Users } from "lucide-react";
import type { IDashboardNavLink } from "@/interface";

export const dashboardNavLinks: readonly IDashboardNavLink[] = [
  {
    id: "overview",
    href: "/dashboard",
    labelKey: "dashboard.nav.overview",
    icon: LayoutDashboard,
    roles: ["OWNER", "ADMIN", "STAFF"],
    isAvailable: true,
  },
  {
    id: "products",
    href: "/dashboard/products",
    labelKey: "dashboard.nav.products",
    icon: Package,
    roles: ["OWNER", "ADMIN"],
    isAvailable: true,
  },
  {
    id: "categories",
    href: "/dashboard/categories",
    labelKey: "dashboard.nav.categories",
    icon: Package,
    roles: ["OWNER", "ADMIN"],
    isAvailable: true,
  },
  {
    id: "commerce-settings",
    href: "/dashboard/commerce-settings",
    labelKey: "dashboard.nav.commerceSettings",
    icon: SlidersHorizontal,
    roles: ["OWNER", "ADMIN"],
    isAvailable: true,
  },
  {
    id: "orders",
    href: "/dashboard/orders",
    labelKey: "dashboard.nav.orders",
    icon: ShoppingCart,
    roles: ["OWNER", "ADMIN", "STAFF"],
    isAvailable: true,
  },
  {
    id: "customers",
    href: "/dashboard/customers",
    labelKey: "dashboard.nav.customers",
    icon: Users,
    roles: ["OWNER", "ADMIN"],
    isAvailable: false,
  },
  {
    id: "reports",
    href: "/dashboard/reports",
    labelKey: "dashboard.nav.reports",
    icon: FileText,
    roles: ["OWNER"],
    isAvailable: false,
  },
  {
    id: "payments",
    href: "/dashboard/payments",
    labelKey: "dashboard.nav.payments",
    icon: CreditCard,
    roles: ["OWNER", "ADMIN"],
    isAvailable: true,
  },
];
