import { describe, expect, it } from "vitest";
import { buildAdminPaymentsPath, normalizeAdminPaymentQueueQuery } from "@/lib/adminPaymentsQuery";
import { describeOrderMutationError } from "@/lib/orderMutationError";
import { buildPaymentReviewRules } from "@/lib/paymentReviewRules";
import { adminOrderStatusBodySchema } from "@/validation/adminOrderActions";
import { adminOrderReasonFormSchema } from "@/validation/adminOrderReasonForm";
import { adminPaymentProofUrlSchema } from "@/validation/adminPaymentProof";
import { adminPaymentConfirmBodySchema, adminPaymentRejectBodySchema } from "@/validation/adminPayments";

describe("G3 payment eligibility", () => {
  const uploaded = { method: "ONLINE_TRANSFER", status: "PROOF_UPLOADED" } as const;
  const noReview = { canConfirm: false, canReject: false };

  it("allows owner and admin to review uploaded transfers and hides both actions from staff", () => {
    for (const role of ["OWNER", "ADMIN"] as const) {
      expect(buildPaymentReviewRules(role, "RECEIVED", uploaded)).toEqual({ canConfirm: true, canReject: true });
    }
    expect(buildPaymentReviewRules("STAFF", "RECEIVED", uploaded)).toEqual(noReview);
  });

  it("blocks COD and non-reviewable statuses and only allows rejection on canceled orders", () => {
    expect(buildPaymentReviewRules("OWNER", "RECEIVED", { ...uploaded, method: "COD" })).toEqual(noReview);
    for (const status of ["PENDING", "CONFIRMED", "REJECTED", "CANCELED"] as const) {
      expect(buildPaymentReviewRules("OWNER", "RECEIVED", { ...uploaded, status })).toEqual(noReview);
    }
    expect(buildPaymentReviewRules("ADMIN", "CANCELED", uploaded)).toEqual({ canConfirm: false, canReject: true });
  });

  it("cannot escape the online proof queue via filters or an invalid page", () => {
    const hostileQuery = { status: "CONFIRMED", method: "COD", orderId: "another-order", q: "other" };
    expect(buildAdminPaymentsPath(normalizeAdminPaymentQueueQuery({ ...hostileQuery, page: "2" })))
      .toBe("payments?page=2&limit=20&status=PROOF_UPLOADED&method=ONLINE_TRANSFER");
    expect(buildAdminPaymentsPath(normalizeAdminPaymentQueueQuery({ ...hostileQuery, page: "9".repeat(30) })))
      .toBe("payments?page=1&limit=20&status=PROOF_UPLOADED&method=ONLINE_TRANSFER");
  });
});

describe("G3 action payloads and feedback", () => {
  it("rejects blank and oversized reasons before submitting cancellation or payment rejection", () => {
    for (const reason of ["", " \n\t ", "x".repeat(1001)]) {
      expect(adminOrderReasonFormSchema.safeParse({ reason, note: "" }).success).toBe(false);
      expect(adminOrderStatusBodySchema.safeParse({ status: "CANCELED", reason }).success).toBe(false);
      expect(adminPaymentRejectBodySchema.safeParse({ reason }).success).toBe(false);
    }
    expect(adminOrderReasonFormSchema.parse({ reason: " Verified ", note: " " }))
      .toEqual({ reason: "Verified", note: "" });
    expect(adminOrderReasonFormSchema.safeParse({ reason: "valid", note: "x".repeat(2001) }).success).toBe(false);
    expect(adminPaymentConfirmBodySchema.safeParse(undefined).success).toBe(true);
    expect(adminPaymentConfirmBodySchema.safeParse({ status: "CONFIRMED" }).success).toBe(false);
  });

  it.each([
    ["ORDER_INVALID_STATUS_TRANSITION", "orderInvalidStatusTransition"],
    ["ORDER_STATUS_UNCHANGED", "orderStatusUnchanged"],
    ["ORDER_HAS_ACTIVE_SHIPMENT", "orderHasActiveShipment"],
    ["PAYMENT_ALREADY_CONFIRMED", "paymentAlreadyConfirmed"],
    ["PAYMENT_NOT_REVIEWABLE", "paymentNotReviewable"],
    ["PAYMENT_REVIEW_CONFLICT", "paymentReviewConflict"],
    ["ORDER_CANCELED", "orderCanceled"],
  ])("refreshes the order on %s and keeps the specific translated error", (code, key) => {
    expect(describeOrderMutationError({ status: 409, code })).toEqual({
      shouldRefresh: true, key: `dashboard.errors.${key}`,
    });
  });

  it("shows non-conflict errors without triggering the stale-state path", () => {
    expect(describeOrderMutationError({ status: 403, code: "FORBIDDEN" })).toEqual({
      shouldRefresh: false, key: "dashboard.errors.forbidden",
    });
  });
});

describe("G3 proof display", () => {
  const host = "https://res.cloudinary.com/demo/image/upload";
  const path = `/om-eman/proofs/${"a".repeat(64)}/image.png`;

  it("accepts the delivery URLs produced by the proof upload flow", () => {
    expect(adminPaymentProofUrlSchema.safeParse(`${host}${path}`).success).toBe(true);
    expect(adminPaymentProofUrlSchema.safeParse(`${host}/v123${path}`).success).toBe(true);
  });

  it("rejects unavailable proofs and URLs outside the approved delivery path", () => {
    expect(adminPaymentProofUrlSchema.safeParse(null).success).toBe(false);
    expect(adminPaymentProofUrlSchema.safeParse(`${host}/om-eman/products/item.png`).success).toBe(false);
    expect(adminPaymentProofUrlSchema.safeParse(`${host}${path}?anything=1`).success).toBe(false);
    expect(adminPaymentProofUrlSchema.safeParse(`https://example.test${path}`).success).toBe(false);
  });
});
