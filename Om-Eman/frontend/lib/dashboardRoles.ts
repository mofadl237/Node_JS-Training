import type { IDashboardNavLink, TEmployeeRole } from "@/interface";

export const canAccess = (
  role: TEmployeeRole,
  item: Pick<IDashboardNavLink, "roles">,
): boolean => item.roles.includes(role);

const PRODUCT_WRITE_ROLES: readonly TEmployeeRole[] = ["OWNER", "ADMIN"];

export const canManageProducts = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: PRODUCT_WRITE_ROLES });

export const canManagePromotions = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: PRODUCT_WRITE_ROLES });

export const canManageShipping = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: PRODUCT_WRITE_ROLES });

const COMMERCE_SETTINGS_ROLES: readonly TEmployeeRole[] = ["OWNER", "ADMIN"];

export const canManageCommerceSettings = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: COMMERCE_SETTINGS_ROLES });

const ORDER_VIEW_ROLES: readonly TEmployeeRole[] = ["OWNER", "ADMIN", "STAFF"];
const ORDER_WRITE_ROLES: readonly TEmployeeRole[] = ["OWNER", "ADMIN", "STAFF"];
const PAYMENT_REVIEW_ROLES: readonly TEmployeeRole[] = ["OWNER", "ADMIN"];

export const canViewOrders = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: ORDER_VIEW_ROLES });

export const canManageOrders = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: ORDER_WRITE_ROLES });

export const canManageShipments = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: ORDER_WRITE_ROLES });

export const canManageInvoices = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: PAYMENT_REVIEW_ROLES });

export const canSeeFinances = (role: TEmployeeRole): boolean => role === "OWNER";

export const canReviewPayments = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: PAYMENT_REVIEW_ROLES });
