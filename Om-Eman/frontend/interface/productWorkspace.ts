import type { IAdminCategory, IAdminPackageRow } from "./dashboardPackage";
import type { IAdminSubcategory, IProductRow } from "./dashboard";

export interface IProductWorkspaceData {
  product: IProductRow;
  packages: IAdminPackageRow[];
  packagesTruncated: boolean;
  subcategories: IAdminSubcategory[];
  categories: IAdminCategory[];
  hasImage: boolean;
}

export interface IProductWorkspaceFailure {
  ok: false;
  status: number;
  code: string;
  unauthenticated: boolean;
}

export type TProductWorkspaceResult =
  | { ok: true; data: IProductWorkspaceData }
  | IProductWorkspaceFailure;
