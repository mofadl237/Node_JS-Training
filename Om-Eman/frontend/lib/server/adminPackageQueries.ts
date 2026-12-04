import "server-only";
import type { IAdminPackageRow } from "@/interface";
import { adminFetch, type TAdminResult } from "@/lib/server/adminFetch";
import {
  adminPackageIdSchema,
  adminPackageRowSchema,
} from "@/validation/adminPackage";

export const getAdminPackageById = (id: string): Promise<TAdminResult<IAdminPackageRow>> => {
  const parsed = adminPackageIdSchema.safeParse(id);
  if (!parsed.success) {
    return Promise.resolve({
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      unauthenticated: false,
    });
  }
  return adminFetch<IAdminPackageRow>(
    `product-packages/${encodeURIComponent(parsed.data)}`,
    adminPackageRowSchema,
  );
};
