import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPrisma = vi.hoisted(() => {
  const tx = {
    productImage: { findMany: vi.fn(), update: vi.fn(), findUniqueOrThrow: vi.fn() },
    auditLog: { create: vi.fn() },
  };
  return { $transaction: vi.fn(), __tx: tx };
});

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));

const { ProductImageService } = await import("../../src/modules/productImage/service.js");

const img = (over: Partial<any>) => ({
  id: over.id ?? "img_a",
  productId: over.productId ?? "prod_1",
  url: over.url ?? "https://res.cloudinary.com/demo/image/upload/v1/a.jpg",
  altAr: null, altEn: null, sortOrder: over.sortOrder ?? 0, isPrimary: over.isPrimary ?? false,
  createdAt: new Date("2026-01-01T00:00:00Z"), updatedAt: new Date("2026-01-01T00:00:00Z"),
});

describe("ProductImageService.reorder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(async (cb: any) => cb(mockPrisma.__tx));
    mockPrisma.__tx.auditLog.create.mockResolvedValue({});
  });

  it("swaps sortOrder atomically in a single transaction", async () => {
    const a = img({ id: "a", sortOrder: 1 });
    const b = img({ id: "b", sortOrder: 2 });
    mockPrisma.__tx.productImage.findMany.mockResolvedValue([a, b]);
    mockPrisma.__tx.productImage.update
      .mockResolvedValueOnce({ ...a, sortOrder: -999 }) // temp not asserted
      .mockResolvedValueOnce({ ...b, sortOrder: 1 })
      .mockResolvedValueOnce({ ...a, sortOrder: 2 });
    mockPrisma.__tx.productImage.findUniqueOrThrow.mockResolvedValue({ ...b, sortOrder: 1 });

    const svc = new ProductImageService();
    const result = await svc.reorder("a", "b", "emp_1");

    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockPrisma.__tx.productImage.update).toHaveBeenCalledTimes(3);
    expect(mockPrisma.__tx.productImage.update.mock.calls[0][0]).toMatchObject({ where: { id: "a" }, data: { sortOrder: 0 } });
    expect(mockPrisma.__tx.productImage.update.mock.calls[1][0]).toMatchObject({ where: { id: "b" }, data: { sortOrder: 1 } });
    expect(mockPrisma.__tx.productImage.update.mock.calls[2][0]).toMatchObject({ where: { id: "a" }, data: { sortOrder: 2 } });
    expect(result.map((r) => [r.id, r.sortOrder])).toEqual([["a", 2], ["b", 1]]);
    expect(mockPrisma.__tx.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it("rejects missing image without writing", async () => {
    mockPrisma.__tx.productImage.findMany.mockResolvedValue([img({ id: "a" })]);
    const svc = new ProductImageService();
    await expect(svc.reorder("a", "missing", "emp_1")).rejects.toMatchObject({ code: "PRODUCTIMAGE_NOT_FOUND", statusCode: 404 });
    expect(mockPrisma.__tx.productImage.update).not.toHaveBeenCalled();
  });

  it("rejects images from different products", async () => {
    mockPrisma.__tx.productImage.findMany.mockResolvedValue([img({ id: "a", productId: "p1" }), img({ id: "b", productId: "p2" })]);
    const svc = new ProductImageService();
    await expect(svc.reorder("a", "b", "emp_1")).rejects.toMatchObject({ code: "PRODUCT_IMAGE_REORDER_PRODUCT_MISMATCH", statusCode: 409 });
    expect(mockPrisma.__tx.productImage.update).not.toHaveBeenCalled();
  });

  it("rolls back when transaction throws mid-swap (no commit)", async () => {
    const a = img({ id: "a", sortOrder: 1 });
    const b = img({ id: "b", sortOrder: 2 });
    mockPrisma.__tx.productImage.findMany.mockResolvedValue([a, b]);
    mockPrisma.__tx.productImage.update
      .mockResolvedValueOnce({ ...a, sortOrder: 0 })
      .mockRejectedValueOnce(new Error("db fail"));
    mockPrisma.$transaction.mockImplementation(async (cb: any) => cb(mockPrisma.__tx));
    const svc = new ProductImageService();
    await expect(svc.reorder("a", "b", "emp_1")).rejects.toThrow("db fail");
    expect(mockPrisma.__tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("retries retryable conflict then surfaces conflict", async () => {
    const conflict = Object.assign(new Error("conflict"), { code: "P2034" });
    Object.setPrototypeOf(conflict, Prisma.PrismaClientKnownRequestError.prototype);
    mockPrisma.$transaction.mockRejectedValue(conflict);
    const svc = new ProductImageService();
    await expect(svc.reorder("a", "b", "emp_1")).rejects.toMatchObject({ code: "PRODUCT_IMAGE_REORDER_CONFLICT", statusCode: 409 });
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(3);
  });

  it("rejects same id before transaction", async () => {
    const svc = new ProductImageService();
    await expect(svc.reorder("a", "a", "emp_1")).rejects.toMatchObject({ code: "PRODUCT_IMAGE_REORDER_INVALID" });
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it("renumbers the product and swaps positions when sortOrders tie (no silent no-op)", async () => {
    const a = img({ id: "a", sortOrder: 0 });
    const b = img({ id: "b", sortOrder: 0 });
    const c = img({ id: "c", sortOrder: 0 });
    mockPrisma.__tx.productImage.findMany
      .mockResolvedValueOnce([a, b])
      .mockResolvedValueOnce([a, b, c]);
    mockPrisma.__tx.productImage.update.mockResolvedValue({});
    mockPrisma.__tx.productImage.findUniqueOrThrow
      .mockResolvedValueOnce({ ...a, sortOrder: 1 })
      .mockResolvedValueOnce({ ...b, sortOrder: 0 });

    const svc = new ProductImageService();
    const result = await svc.reorder("a", "b", "emp_1");

    const finalUpdates = mockPrisma.__tx.productImage.update.mock.calls.slice(3);
    expect(finalUpdates.map((call: any) => [call[0].where.id, call[0].data.sortOrder]))
      .toEqual([["a", 1], ["b", 0], ["c", 2]]);
    expect(result.map((r) => [r.id, r.sortOrder])).toEqual([["a", 1], ["b", 0]]);
    expect(finalUpdates[0][0].data.sortOrder).not.toBe(finalUpdates[1][0].data.sortOrder);
    expect(mockPrisma.__tx.auditLog.create).toHaveBeenCalledTimes(1);
    expect(mockPrisma.__tx.auditLog.create.mock.calls[0][0].data.newValues).toMatchObject({ renumbered: true });
  });
});
