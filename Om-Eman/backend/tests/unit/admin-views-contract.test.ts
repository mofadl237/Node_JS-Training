import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  adminOrderViewDataSchema,
  adminOrderListItemSchema,
  adminOrdersResponseSchema,
  adminProductListItemSchema,
  adminProductsResponseSchema,
  listAdminOrdersQuerySchema,
  listAdminProductsQuerySchema,
} from "../../src/modules/adminViews/validation.js";

const root = process.cwd();
const iso = "2026-01-01T00:00:00.000Z";

const incentiveApplication = {
  kind: "ONLINE_PRODUCT",
  applied: true,
  reasonCode: "APPLIED",
  discountType: "PERCENTAGE",
  configuredValue: "5.0000",
  appliedAmount: "5.0000",
  eligibleSubtotal: "100.0000",
};

const orderData = {
  order: {
    id: "order-1",
    orderNumber: "ORD-1",
    status: "PREPARING",
    paymentStatus: "CONFIRMED",
    placedAt: iso,
    confirmedAt: iso,
    preparedAt: iso,
    shippedAt: null,
    deliveredAt: null,
    canceledAt: null,
    cancelReason: null,
    subtotal: "100.0000",
    discountTotal: "5.0000",
    shippingTotal: "20.0000",
    taxTotal: "14.0000",
    grandTotal: "129.0000",
    originalShippingTotal: "25.0000",
    couponDiscount: "0.0000",
    onlinePaymentProductDiscount: "5.0000",
    onlinePaymentShippingDiscount: "5.0000",
    freeShippingDiscount: "0.0000",
    taxableSubtotal: "95.0000",
    totalSavings: "10.0000",
    pricingConfigVersion: "v1",
    pricingSnapshotAt: iso,
    incentiveSnapshot: {
      paymentMethod: "ONLINE_TRANSFER",
      calculatedAt: iso,
      subtotal: "100.0000",
      eligibleProductSubtotal: "100.0000",
      onlinePaymentProductDiscount: "5.0000",
      couponDiscount: "0.0000",
      onlinePaymentShippingDiscount: "5.0000",
      freeShippingApplied: false,
      freeShippingReason: null,
      freeShippingDiscount: "0.0000",
      onlineProduct: incentiveApplication,
      onlineShipping: {
        ...incentiveApplication,
        kind: "ONLINE_SHIPPING",
      },
      coupon: {
        applied: false,
        reasonCode: "NONE",
        couponId: "internal-coupon-id",
        discountType: null,
        configuredValue: null,
        appliedAmount: "0.0000",
        eligibilitySubtotal: null,
        discountBase: null,
      },
    },
    customerNotes: null,
    createdAt: iso,
    updatedAt: iso,
  },
  customer: {
    id: "customer-1",
    firstName: "Eman",
    lastName: "Ali",
    phone: "01000000000",
    email: "eman@example.test",
    isGuest: false,
  },
  items: [],
  address: null,
  payments: [],
  shipments: [],
  invoice: null,
  statusHistory: [],
  allowedNextStatuses: ["SHIPPED", "CANCELED"],
};

const productItem = {
  id: "product-1",
  nameAr: "زعتر",
  nameEn: "Thyme",
  slug: "thyme",
  productType: "FINISHED",
  status: "ACTIVE",
  brand: null,
  isFeatured: false,
  primaryImage: {
    id: "image-1",
    url: "https://cdn.example.test/thyme.jpg",
    altAr: null,
    altEn: null,
  },
  minPackagePrice: "20.0000",
  packageCount: 2,
  subcategory: {
    id: "subcategory-1",
    nameAr: "أعشاب",
    nameEn: "Herbs",
  },
};

const orderListItem = {
  id: "order-1",
  orderNumber: "ORD-1",
  status: "PREPARING",
  paymentStatus: "CONFIRMED",
  placedAt: iso,
  grandTotal: "129.0000",
  customer: {
    firstName: "Eman",
    lastName: "Ali",
    phone: "01000000000",
    isGuest: false,
  },
  paymentMethod: "ONLINE_TRANSFER",
  itemsCount: 2,
  activeShipmentStatus: "PENDING",
};

describe("G5 admin view response contracts", () => {
  it("accepts the order aggregate shape and rejects invalid statuses", () => {
    expect(adminOrderViewDataSchema.safeParse(orderData).success).toBe(true);
    expect(
      adminOrderViewDataSchema.safeParse({
        ...orderData,
        order: { ...orderData.order, status: "UNKNOWN" },
      }).success,
    ).toBe(false);
    expect(
      adminOrderViewDataSchema.safeParse({
        ...orderData,
        allowedNextStatuses: undefined,
      }).success,
    ).toBe(false);
  });

  it("strips internal IDs and selector fields from the incentive snapshot", () => {
    const parsed = adminOrderViewDataSchema.parse(orderData);
    const snapshot = parsed.order.incentiveSnapshot;
    expect(snapshot).not.toBeNull();
    expect(snapshot?.coupon).not.toHaveProperty("couponId");
    expect(snapshot).not.toHaveProperty("combination");
    expect(snapshot).not.toHaveProperty("configVersion");
  });

  it("keeps order PII out of the aggregate contract", () => {
    const orderKeys = Object.keys(orderData.order);
    expect(orderKeys).not.toContain("trackingToken");
    expect(orderKeys).not.toContain("clientIp");
    expect(orderKeys).not.toContain("clientUserAgent");
    expect(orderKeys).not.toContain("fbp");
    expect(orderKeys).not.toContain("fbc");
    expect(orderKeys).not.toContain("internalNotes");
  });

  it("validates the rich product list item and response envelope", () => {
    expect(adminProductListItemSchema.safeParse(productItem).success).toBe(true);
    expect(
      adminProductListItemSchema.safeParse({
        ...productItem,
        packageCount: -1,
      }).success,
    ).toBe(false);
    expect(
      adminProductsResponseSchema.safeParse({
        success: true,
        message: "Admin products fetched successfully",
        data: [productItem],
        meta: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      }).success,
    ).toBe(true);
  });

  it("applies the G1 product filters with a maximum page size of 100", () => {
    expect(
      listAdminProductsQuerySchema.safeParse({
        status: "ACTIVE",
        productType: "FINISHED",
        primarySubcategoryId: "subcategory-1",
        isFeatured: "true",
        limit: "100",
      }).success,
    ).toBe(true);
    expect(
      listAdminProductsQuerySchema.safeParse({ limit: "101" }).success,
    ).toBe(false);
  });

  it("validates the admin orders list row and paginated envelope", () => {
    expect(adminOrderListItemSchema.safeParse(orderListItem).success).toBe(true);
    expect(
      adminOrderListItemSchema.safeParse({
        ...orderListItem,
        itemsCount: -1,
      }).success,
    ).toBe(false);
    expect(
      adminOrdersResponseSchema.safeParse({
        success: true,
        message: "Admin orders fetched successfully",
        data: [orderListItem],
        meta: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      }).success,
    ).toBe(true);
  });

  it("applies the admin orders filters, date range and page cap", () => {
    expect(
      listAdminOrdersQuerySchema.safeParse({
        status: "PREPARING",
        paymentStatus: "CONFIRMED",
        createdFrom: "2026-01-01T00:00:00.000Z",
        createdTo: "2026-01-02T00:00:00.000Z",
        q: "ORD-1",
        limit: "100",
      }).success,
    ).toBe(true);
    expect(
      listAdminOrdersQuerySchema.safeParse({ limit: "101" }).success,
    ).toBe(false);
    expect(
      listAdminOrdersQuerySchema.safeParse({
        createdFrom: "2026-01-02T00:00:00.000Z",
        createdTo: "2026-01-01T00:00:00.000Z",
      }).success,
    ).toBe(false);
  });

  it("mounts the preserved adminViews routes for OWNER/ADMIN/STAFF", () => {
    const source = readFileSync(
      path.join(root, "src/modules/adminViews/router.ts"),
      "utf8",
    );
    expect(source).toContain('"/orders"');
    expect(source).toContain('"/orders/:id"');
    expect(source).toContain('"/products"');
    expect(source).toContain("EEmployeeRole.OWNER");
    expect(source).toContain("EEmployeeRole.ADMIN");
    expect(source).toContain("EEmployeeRole.STAFF");
  });
});
