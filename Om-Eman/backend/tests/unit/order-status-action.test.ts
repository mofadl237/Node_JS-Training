import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { moduleMetadata } from "../../src/modules/module-metadata.js";
import { updateOrderSchema } from "../../src/modules/order/validation.js";
import { changeOrderStatusSchema } from "../../src/modules/orderActions/validation.js";
import { isManualOrderStatusAllowed } from "../../src/utils/order-transitions.js";

const root = process.cwd();

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("G2 order PATCH lock", () => {
  it("rejects lifecycle fields on the generated Order update schema", () => {
    for (const field of [
      "status",
      "paymentStatus",
      "placedAt",
      "confirmedAt",
      "preparedAt",
      "shippedAt",
      "deliveredAt",
      "canceledAt",
      "cancelReason",
    ]) {
      expect(updateOrderSchema.safeParse({ [field]: "x" }).success).toBe(false);
    }
  });

  it("still accepts non-lifecycle fields", () => {
    expect(updateOrderSchema.safeParse({}).success).toBe(true);
    expect(
      updateOrderSchema.safeParse({ internalNotes: "prepared by ops" }).success,
    ).toBe(true);
  });

  it("rejects a locked field mixed with a valid field", () => {
    expect(
      updateOrderSchema.safeParse({
        internalNotes: "prepared by ops",
        status: "CONFIRMED",
      }).success,
    ).toBe(false);
  });

  it("removes lifecycle fields from the Order update metadata", () => {
    const orderMeta = moduleMetadata.find((meta) => meta.modelName === "Order");
    expect(orderMeta).toBeDefined();
    const names = orderMeta?.updateFields.map((field) => field.name) ?? [];
    expect(names).toContain("orderNumber");
    expect(names).toContain("internalNotes");
    expect(names).not.toContain("status");
    expect(names).not.toContain("paymentStatus");
    expect(names).not.toContain("cancelReason");
    expect(names).not.toContain("deliveredAt");
  });
});

describe("G2 change-order-status body", () => {
  it("requires a reason when canceling", () => {
    const result = changeOrderStatusSchema.safeParse({ status: "CANCELED" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["reason"]);
    }
  });

  it("accepts cancellation with a non-blank reason", () => {
    expect(
      changeOrderStatusSchema.safeParse({
        status: "CANCELED",
        reason: "customer requested cancellation",
      }).success,
    ).toBe(true);
  });

  it("rejects unknown fields so paymentStatus cannot be smuggled in", () => {
    expect(
      changeOrderStatusSchema.safeParse({
        status: "CONFIRMED",
        paymentStatus: "CONFIRMED",
      }).success,
    ).toBe(false);
  });

  it("accepts an optional note", () => {
    expect(
      changeOrderStatusSchema.safeParse({
        status: "PREPARING",
        note: "picked from shelf A",
      }).success,
    ).toBe(true);
  });
});

describe("G2 order status action wiring", () => {
  it("mounts the route with authentication and OWNER/ADMIN authorization", () => {
    const router = read("src/modules/orderActions/router.ts");

    expect(router).toMatch(
      /router\.post\(\s*"\/:id\/status",\s*authenticate,\s*authorize\(EEmployeeRole\.OWNER,\s*EEmployeeRole\.ADMIN\),\s*validateParams\(orderIdParamSchema\),\s*validateBody\(changeOrderStatusSchema\),\s*controller\.changeStatus/s,
    );
  });

  it("uses the JWT employee and rejects a manual SHIPPED transition", () => {
    const controller = read("src/modules/orderActions/controller.ts");

    expect(controller).toContain("IAuthRequest");
    expect(controller).toContain("req.employee!.id");
    expect(controller).toContain("ORDER_SHIPPED_REQUIRES_SHIPMENT");
    expect(controller).toContain('req.get("user-agent")');
    expect(isManualOrderStatusAllowed("SHIPPED")).toBe(false);
  });

  it("keeps the preserved module and Order lock in the generator", () => {
    const generator = read("scripts/generate-modules.ts");

    expect(generator).toContain('"orderActions"');
    expect(generator).toContain("updateLockedFields");
    expect(generator).toContain("allowedUpdateFields");
    expect(generator).toContain("orderActionsRouter");
    expect(generator).toContain('router.use("/orders", orderActionsRouter);');
  });

  it("documents the new operation in Swagger", () => {
    const swagger = read("src/config/swagger.ts");

    expect(swagger).toContain('"/orders/{id}/status"');
    expect(swagger).toContain('operationId: "changeOrderStatus"');
    expect(swagger).toContain("PICKED_UP");
  });
});
