import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { moduleMetadata } from "../../src/modules/module-metadata.js";
import { updatePaymentSchema } from "../../src/modules/payment/validation.js";
import {
  confirmPaymentSchema,
  rejectPaymentSchema,
} from "../../src/modules/paymentActions/validation.js";

const root = process.cwd();

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

const LOCKED_REVIEW_FIELDS = [
  "status",
  "confirmedAt",
  "confirmedByEmployeeId",
  "rejectionReason",
] as const;

describe("G3 payment PATCH lock", () => {
  it("rejects review fields on the generated Payment update schema", () => {
    for (const field of LOCKED_REVIEW_FIELDS) {
      expect(updatePaymentSchema.safeParse({ [field]: "x" }).success).toBe(
        false,
      );
    }
  });

  it("still accepts non-review fields, including notes and the transfer reference", () => {
    expect(updatePaymentSchema.safeParse({}).success).toBe(true);
    expect(
      updatePaymentSchema.safeParse({
        notes: "reviewed by ops",
        transactionReference: "TRX-123",
      }).success,
    ).toBe(true);
  });

  it("rejects a locked field mixed with a valid field and unknown fields", () => {
    expect(
      updatePaymentSchema.safeParse({
        notes: "reviewed by ops",
        status: "CONFIRMED",
      }).success,
    ).toBe(false);
    expect(
      updatePaymentSchema.safeParse({
        notes: "reviewed by ops",
        unexpected: true,
      }).success,
    ).toBe(false);
  });

  it("removes the review fields from the Payment update metadata", () => {
    const paymentMeta = moduleMetadata.find(
      (meta) => meta.modelName === "Payment",
    );
    expect(paymentMeta).toBeDefined();
    const names = paymentMeta?.updateFields.map((field) => field.name) ?? [];
    expect(names).toContain("notes");
    expect(names).toContain("transactionReference");
    for (const field of LOCKED_REVIEW_FIELDS) {
      expect(names).not.toContain(field);
    }
  });
});

describe("G3 payment review action bodies", () => {
  it("requires a non-blank rejection reason and rejects unknown fields", () => {
    expect(rejectPaymentSchema.safeParse({}).success).toBe(false);
    expect(rejectPaymentSchema.safeParse({ reason: "   " }).success).toBe(
      false,
    );
    expect(
      rejectPaymentSchema.safeParse({
        reason: "wrong amount",
        status: "REJECTED",
      }).success,
    ).toBe(false);
    expect(
      rejectPaymentSchema.safeParse({ reason: "wrong amount" }).success,
    ).toBe(true);
  });

  it("accepts an empty confirm body but rejects unknown fields", () => {
    expect(confirmPaymentSchema.safeParse(undefined).success).toBe(true);
    expect(confirmPaymentSchema.safeParse({}).success).toBe(true);
    expect(
      confirmPaymentSchema.safeParse({ status: "CONFIRMED" }).success,
    ).toBe(false);
  });
});

describe("G3 payment review action wiring", () => {
  it("mounts confirm and reject with authentication and OWNER/ADMIN authorization", () => {
    const router = read("src/modules/paymentActions/router.ts");

    for (const action of ["confirm", "reject"]) {
      expect(router).toMatch(
        new RegExp(
          `router\\.post\\(\\s*"/:id/${action}",\\s*authenticate,\\s*authorize\\(EEmployeeRole\\.OWNER,\\s*EEmployeeRole\\.ADMIN\\),\\s*validateParams\\(paymentIdParamSchema\\),\\s*validateBody\\(`,
        ),
      );
    }
    expect(router).toContain("validateBody(confirmPaymentSchema)");
    expect(router).toContain("validateBody(rejectPaymentSchema)");
    expect(router).not.toContain("EEmployeeRole.STAFF");
  });

  it("takes the reviewer identity from the JWT and the request metadata", () => {
    const controller = read("src/modules/paymentActions/controller.ts");

    expect(controller).toContain("IAuthRequest");
    expect(controller).toContain("req.employee!.id");
    expect(controller).toContain("confirmPayment");
    expect(controller).toContain("rejectPayment");
    expect(controller).toContain('req.get("user-agent")');
  });

  it("keeps the preserved module, Payment lock and mount in the generator", () => {
    const generator = read("scripts/generate-modules.ts");

    expect(generator).toContain('"paymentActions"');
    expect(generator).toContain('router.use("/payments", paymentActionsRouter)');
    expect(generator).toContain('import paymentActionsRouter from "./paymentActions/router.js"');
    expect(generator).toMatch(/Payment: \[[\s\S]*?"confirmedByEmployeeId"/);
    expect(generator).toMatch(/Payment: \[[\s\S]*?"rejectionReason"/);
  });

  it("documents both actions in Swagger with strict bodies", () => {
    const swagger = read("src/config/swagger.ts");

    expect(swagger).toContain('"/payments/{id}/confirm"');
    expect(swagger).toContain('"/payments/{id}/reject"');
    expect(swagger).toContain('operationId: "confirmPayment"');
    expect(swagger).toContain('operationId: "rejectPayment"');
    expect(swagger).toContain("additionalProperties: false");
  });
});
