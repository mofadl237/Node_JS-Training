import { beforeEach, describe, expect, it, vi } from "vitest";
import { EOrderStatus, EPaymentMethod, EPaymentStatus } from "@prisma/client";
import { AppError } from "../../src/shared/errors.js";

const mockPrisma = vi.hoisted(() => ({
  order: { findUnique: vi.fn() },
  auditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));

const { UploadsService } = await import("../../src/modules/uploads/service.js");
const { generateOpaqueToken } = await import("../../src/utils/secure-token.js");

const TRACKING_TOKEN = generateOpaqueToken();

describe("UploadsService.signProof", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: unknown) => unknown) => cb(mockPrisma));
    mockPrisma.auditLog.create.mockResolvedValue({});
    process.env.CLOUDINARY_CLOUD_NAME = "demo";
    process.env.CLOUDINARY_API_KEY = "key";
    process.env.CLOUDINARY_API_SECRET = "secret";
  });

  it("rejects unknown order and returns no signature", async () => {
    mockPrisma.order.findUnique.mockResolvedValue(null);
    const svc = new UploadsService();

    await expect(
      svc.signProof({ orderId: "missing-order", trackingToken: TRACKING_TOKEN }),
    ).rejects.toMatchObject({ name: "ForbiddenError", code: "ORDER_ACCESS_DENIED", statusCode: 403 });
  });

  it("rejects wrong tracking token before DB signature decision path completes", async () => {
    mockPrisma.order.findUnique.mockResolvedValue({
      id: "order-1",
      status: EOrderStatus.RECEIVED,
      trackingToken: generateOpaqueToken(),
      payments: [{ id: "p1", method: EPaymentMethod.ONLINE_TRANSFER, status: EPaymentStatus.PENDING }],
    });
    const svc = new UploadsService();

    await expect(
      svc.signProof({ orderId: "order-1", trackingToken: TRACKING_TOKEN }),
    ).rejects.toMatchObject({ code: "ORDER_ACCESS_DENIED" });
  });

  it("rejects ineligible payment state", async () => {
    mockPrisma.order.findUnique.mockResolvedValue({
      id: "order-1",
      status: EOrderStatus.RECEIVED,
      trackingToken: TRACKING_TOKEN,
      payments: [{ id: "p1", method: EPaymentMethod.COD, status: EPaymentStatus.PENDING }],
    });
    const svc = new UploadsService();

    await expect(
      svc.signProof({ orderId: "order-1", trackingToken: TRACKING_TOKEN }),
    ).rejects.toMatchObject({ code: "PAYMENT_METHOD_NOT_ONLINE" });
  });

  it("signs eligible online-transfer order and binds folder to order/token hash", async () => {
    mockPrisma.order.findUnique.mockResolvedValue({
      id: "order-1",
      status: EOrderStatus.RECEIVED,
      trackingToken: TRACKING_TOKEN,
      payments: [{ id: "p1", method: EPaymentMethod.ONLINE_TRANSFER, status: EPaymentStatus.PENDING }],
    });
    const svc = new UploadsService();

    const result = await svc.signProof({ orderId: "order-1", trackingToken: TRACKING_TOKEN });

    expect(result.allowedFormats).toBe("jpg,jpeg,png,webp");
    expect(result.folder.startsWith("om-eman/proofs/")).toBe(true);
    expect(result.folder.split("/").at(-1)).toMatch(/^[a-f0-9]{64}$/);
    expect(result.folder).not.toContain(TRACKING_TOKEN);
    expect(result.folder).not.toContain("order-1/");
    expect(result.signature).toEqual(expect.any(String));
    expect(result.timestamp).toEqual(expect.any(Number));
    expect(result.uploadUrl).toMatch(/^https:\/\/api\.cloudinary\.com\/v1_1\/.+\/image\/upload$/);
    expect(result.cloudName).toEqual(expect.any(String));
    expect(result.apiKey).toEqual(expect.any(String));
  });

  it("never returns signature fields on denial", async () => {
    mockPrisma.order.findUnique.mockResolvedValue(null);
    const svc = new UploadsService();
    let caught: unknown;
    try {
      await svc.signProof({ orderId: "missing-order", trackingToken: TRACKING_TOKEN });
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(AppError);
    expect(caught).not.toMatchObject({ signature: expect.anything(), uploadUrl: expect.anything() });
  });
});
