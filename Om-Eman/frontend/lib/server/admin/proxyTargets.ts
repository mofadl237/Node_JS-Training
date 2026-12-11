import type { z } from "zod";
import { z as zod } from "zod";
import type { IPaginationMeta } from "@/interface";
import { adminCategoryListSchema, adminCategoryRowSchema } from "@/validation/adminCategory";
import { adminEmployeeSchema } from "@/validation/adminLogin";
import {
  adminMerchantSettingListSchema,
  adminMerchantSettingStateSchema,
  adminMerchantSettingWriteResultSchema,
} from "@/validation/adminMerchantSettings";
import { adminPackageListSchema, adminPackageRowSchema } from "@/validation/adminPackage";
import {
  adminPaginationMetaSchema,
  adminProductListSchema,
  adminProductRowSchema,
} from "@/validation/adminProduct";
import {
  adminProductImageListSchema,
  adminProductImageRowSchema,
} from "@/validation/adminProductImage";
import {
  adminSubcategoryListSchema,
  adminSubcategorySchema,
} from "@/validation/adminSubcategory";
import { adminUploadSignatureSchema } from "@/validation/adminUploadSign";

export interface IAdminTargetSchema {
  schema: z.ZodType<unknown>;
  metaSchema?: z.ZodType<IPaginationMeta>;
}

export const adminDeleteResponseSchema = zod.undefined();

export const adminReadTarget = (path: string): IAdminTargetSchema => {
  if (path === "/merchant-settings") return { schema: adminMerchantSettingListSchema };
  if (path.startsWith("/merchant-settings/")) return { schema: adminMerchantSettingStateSchema };
  if (path.startsWith("/product-images/")) return { schema: adminProductImageRowSchema };
  if (path.startsWith("/product-images")) {
    return { schema: adminProductImageListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/categories")) {
    return { schema: adminCategoryListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/subcategories")) {
    return { schema: adminSubcategoryListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/product-packages/")) return { schema: adminPackageRowSchema };
  if (path.startsWith("/product-packages")) {
    return { schema: adminPackageListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/products/")) return { schema: adminProductRowSchema };
  if (path.startsWith("/products")) {
    return { schema: adminProductListSchema, metaSchema: adminPaginationMetaSchema };
  }
  return { schema: adminEmployeeSchema };
};

export const adminWriteTarget = (path: string): IAdminTargetSchema => {
  if (path.startsWith("/merchant-settings")) {
    return { schema: adminMerchantSettingWriteResultSchema };
  }
  if (path.startsWith("/product-images")) return { schema: adminProductImageRowSchema };
  if (path.startsWith("/categories")) return { schema: adminCategoryRowSchema };
  if (path.startsWith("/subcategories")) return { schema: adminSubcategorySchema };
  if (path.startsWith("/uploads/sign")) return { schema: adminUploadSignatureSchema };
  if (path.startsWith("/product-packages")) return { schema: adminPackageRowSchema };
  return { schema: adminProductRowSchema };
};
