import type { IAdminCategory, IAdminPackageRow } from "./dashboardPackage";
import type { IAdminSubcategory, IProductRow } from "./dashboard";

export type TReadinessCheckId =
  | "status"
  | "publishWindow"
  | "package"
  | "sellingPrice"
  | "subcategory"
  | "category"
  | "image";

export type TReadinessCheckState = "pass" | "fail" | "advisory";
export type TReadinessSeverity = "blocking" | "advisory";

export interface IReadinessCheck {
  id: TReadinessCheckId;
  state: TReadinessCheckState;
  severity: TReadinessSeverity;
  fixHref: string | null;
}

export interface IReadinessSummary {
  isVisible: boolean;
  blockingCount: number;
  advisoryCount: number;
  checks: IReadinessCheck[];
}

export interface IReadinessInput {
  product: IProductRow;
  packages: readonly IAdminPackageRow[];
  subcategories: readonly IAdminSubcategory[];
  categories: readonly IAdminCategory[];
  hasImage: boolean;
  now?: Date;
}
