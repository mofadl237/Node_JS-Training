import type { z } from "zod";
import { z as zod } from "zod";
import type { IPaginationMeta } from "@/interface";
import { adminCategoryListSchema, adminCategoryRowSchema } from "@/validation/adminCategory";
import { adminInvoiceActionResultSchema } from "@/validation/adminInvoiceActions";
import { invoiceDeliverySchema } from "@/validation/adminInvoiceDelivery";
import { campaignSummarySchema } from "@/validation/adminCampaign";
import { adminMerchantSettingListSchema, adminMerchantSettingStateSchema, adminMerchantSettingWriteResultSchema } from "@/validation/adminMerchantSettings";
import { adminOrderActionResultSchema } from "@/validation/adminOrderActions";
import { adminOrderListSchema } from "@/validation/adminOrderList";
import { adminOrderViewSchema } from "@/validation/adminOrderView";
import { adminPackageListSchema, adminPackageRowSchema } from "@/validation/adminPackage";
import { adminPaginationMetaSchema, adminProductListSchema, adminProductRowSchema } from "@/validation/adminProduct";
import { buildResult, partRows } from "@/validation/catalogBuild";
import { adminPaymentListSchema, adminPaymentReviewResultSchema } from "@/validation/adminPayments";
import { adminPaymentSummarySchema } from "@/validation/adminPaymentSummary";
import { adminOverviewSchema, costResultSchema, newOrdersSchema } from "@/validation/adminOverview";
import { entrySchema, expensesSchema, inventorySchema, memberSchema, teamSchema } from "@/validation/adminOperations";
import { branchOptionsSchema, branchQuoteSchema, branchResultSchema } from "@/validation/adminBranchOrder";
import { adminProductImageListSchema, adminProductImageRowSchema, imageSyncResult } from "@/validation/adminProductImage";
import { adminShipmentActionResultSchema } from "@/validation/adminShipmentActions";
import { adminShippingCarrierListSchema, adminShippingCarrierSchema } from "@/validation/adminShippingCarrier";
import { adminShippingTariffListSchema, adminShippingTariffRowSchema } from "@/validation/adminShippingTariff";
import {
  adminGovernoratePriceResponseSchema,
  adminShippingBaseResponseSchema,
  adminShippingPricingStateSchema,
} from "@/validation/adminShippingPricing";
import { adminSubcategoryListSchema, adminSubcategorySchema } from "@/validation/adminSubcategory";
import { adminCouponListSchema, adminCouponRowSchema } from "@/validation/adminCoupon";
import {
  adminPromotionListSchema,
  adminPromotionRowSchema,
} from "@/validation/adminPromotion";
import { adminUploadSignatureSchema } from "@/validation/adminUploadSign";

export interface IAdminTargetSchema {
  schema: z.ZodType<unknown>;
  metaSchema?: z.ZodType<IPaginationMeta>;
}

export const adminDeleteResponseSchema = zod.null().optional();

export const adminReadTarget = (path: string): IAdminTargetSchema | null => {
  if (path === "/operations/campaigns") return { schema: campaignSummarySchema };
  if (path === "/operations/team") return { schema: teamSchema };
  if (path.startsWith("/operations/expenses?")) return { schema: expensesSchema };
  if (path.startsWith("/operations/inventory?")) return { schema: inventorySchema };
  if (/^\/invoices\/[^/]+\/delivery$/.test(path)) return { schema: invoiceDeliverySchema };
  if (path.split("?")[0] === "/orders/branch/packages") return { schema: branchOptionsSchema };
  if (path === "/admin-views/new-orders") return { schema: newOrdersSchema };
  if (path.split("?")[0] === "/admin-views/overview") return { schema: adminOverviewSchema };
  if (path.split("?")[0] === "/admin-views/payments/summary") return { schema: adminPaymentSummarySchema };
  if (path === "/admin-views/orders" || path.startsWith("/admin-views/orders?")) {
    return { schema: adminOrderListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/admin-views/orders/")) return { schema: adminOrderViewSchema };
  if (path === "/payments" || path.startsWith("/payments?")) {
    return { schema: adminPaymentListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/shipping-carriers/")) return { schema: adminShippingCarrierSchema };
  if (path === "/shipping-carriers" || path.startsWith("/shipping-carriers?")) {
    return { schema: adminShippingCarrierListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path === "/shipping-pricing") return { schema: adminShippingPricingStateSchema };
  if (path.startsWith("/shipping-tariffs/")) return { schema: adminShippingTariffRowSchema };
  if (path === "/shipping-tariffs" || path.startsWith("/shipping-tariffs?")) {
    return { schema: adminShippingTariffListSchema, metaSchema: adminPaginationMetaSchema };
  }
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
  if (path.startsWith("/promotions/")) return { schema: adminPromotionRowSchema };
  if (path.startsWith("/promotions")) {
    return { schema: adminPromotionListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/coupons/")) return { schema: adminCouponRowSchema };
  if (path.startsWith("/coupons")) {
    return { schema: adminCouponListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/product-packages/")) return { schema: adminPackageRowSchema };
  if (path.startsWith("/product-packages")) {
    return { schema: adminPackageListSchema, metaSchema: adminPaginationMetaSchema };
  }
  if (path.startsWith("/products/builder/parts")) return { schema: partRows };
  if (path.startsWith("/products/")) return { schema: adminProductRowSchema };
  if (path.startsWith("/products")) {
    return { schema: adminProductListSchema, metaSchema: adminPaginationMetaSchema };
  }
  return null;
};

const ORDER_STATUS_PATTERN = /^\/orders\/[^/]+\/status$/;
const PAYMENT_ACTION_PATTERN = /^\/payments\/[^/]+\/(?:confirm|reject)$/;
const SHIPMENT_ACTION_PATTERN = /^\/shipments\/[^/]+\/(?:status|cod-settlement|actual-cost)$/;
const INVOICE_VOID_PATTERN = /^\/invoices\/[^/]+\/void$/;

export const adminWriteTarget = (path: string): IAdminTargetSchema | null => {
  if (path === "/operations/reconcile") return { schema: costResultSchema };
  if (path === "/operations/campaigns") return { schema: entrySchema };
  if (path === "/operations/team") return { schema: memberSchema };
  if (["/operations/expenses", "/operations/expenses/void", "/operations/inventory"].includes(path)) return { schema: entrySchema };
  if (/^\/invoices\/[^/]+\/retry-delivery$/.test(path)) return { schema: invoiceDeliverySchema };
  if (path === "/orders/branch/quote") return { schema: branchQuoteSchema };
  if (path === "/orders/branch/create") return { schema: branchResultSchema };
  if (ORDER_STATUS_PATTERN.test(path)) return { schema: adminOrderActionResultSchema };
  if (PAYMENT_ACTION_PATTERN.test(path)) return { schema: adminPaymentReviewResultSchema };
  if (path === "/shipments" || SHIPMENT_ACTION_PATTERN.test(path)) {
    return { schema: adminShipmentActionResultSchema };
  }
  if (path === "/invoices" || INVOICE_VOID_PATTERN.test(path)) {
    return { schema: adminInvoiceActionResultSchema };
  }
  if (path.startsWith("/merchant-settings")) {
    return { schema: adminMerchantSettingWriteResultSchema };
  }
  if (path === "/product-images/sync") return { schema: imageSyncResult };
  if (path.startsWith("/product-images")) return { schema: adminProductImageRowSchema };
  if (path.startsWith("/categories")) return { schema: adminCategoryRowSchema };
  if (path.startsWith("/subcategories")) return { schema: adminSubcategorySchema };
  if (path.startsWith("/promotions")) return { schema: adminPromotionRowSchema };
  if (path.startsWith("/coupons")) return { schema: adminCouponRowSchema };
  if (path.startsWith("/uploads/sign")) return { schema: adminUploadSignatureSchema };
  if (path === "/shipping-pricing/base") return { schema: adminShippingBaseResponseSchema };
  if (path.startsWith("/shipping-pricing/overrides/")) return { schema: adminGovernoratePriceResponseSchema };
  if (path.startsWith("/shipping-carriers")) return { schema: adminShippingCarrierSchema };
  if (path.startsWith("/shipping-tariffs")) return { schema: adminShippingTariffRowSchema };
  if (path.startsWith("/product-packages")) return { schema: adminPackageRowSchema };
  if (path === "/products/builder/save") return { schema: buildResult };
  if (path.startsWith("/products")) return { schema: adminProductRowSchema };
  return null;
};
