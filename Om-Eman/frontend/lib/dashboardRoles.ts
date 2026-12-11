import type { IDashboardNavLink, TEmployeeRole } from "@/interface";

export const canAccess = (
  role: TEmployeeRole,
  item: Pick<IDashboardNavLink, "roles">,
): boolean => item.roles.includes(role);

const PRODUCT_WRITE_ROLES: readonly TEmployeeRole[] = ["OWNER", "ADMIN"];

export const canManageProducts = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: PRODUCT_WRITE_ROLES });

const COMMERCE_SETTINGS_ROLES: readonly TEmployeeRole[] = ["OWNER", "ADMIN"];

export const canManageCommerceSettings = (role: TEmployeeRole): boolean =>
  canAccess(role, { roles: COMMERCE_SETTINGS_ROLES });
