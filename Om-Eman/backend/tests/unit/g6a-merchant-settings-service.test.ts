import { beforeEach, describe, expect, it, vi } from "vitest";

const ACTOR = {
  employeeId: "employee-1",
  ipAddress: "10.0.0.1",
  userAgent: "vitest",
};

const mockPrisma = vi.hoisted(() => ({
  $transaction: vi.fn(),
  systemSetting: { findMany: vi.fn(), findUnique: vi.fn() },
}));

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));

const { upsertMerchantSetting, listMerchantSettings, generateConfigVersion } =
  await import("../../src/services/merchant-settings.service.js");

interface IStoredRow {
  id: string;
  key: string;
  value: unknown;
  updatedAt: Date;
}

function makeTx(existing: IStoredRow | null, foundIds: string[] = []) {
  const saved: IStoredRow = {
    id: existing?.id ?? "setting-1",
    key: "x",
    value: null,
    updatedAt: new Date("2026-12-10T12:00:00.000Z"),
  };
  const idRows = (args: { where: { id: { in: string[] } } }) =>
    args.where.id.in.filter((id) => foundIds.includes(id)).map((id) => ({ id }));
  return {
    $executeRaw: vi.fn().mockResolvedValue(1),
    systemSetting: {
      findUnique: vi.fn().mockResolvedValue(existing),
      create: vi.fn().mockImplementation(async (args: { data: { key: string; value: unknown } }) => ({
        ...saved,
        key: args.data.key,
        value: args.data.value,
      })),
      update: vi.fn().mockImplementation(async (args: { data: { value: unknown } }) => ({
        ...saved,
        key: existing?.key ?? "x",
        value: args.data.value,
      })),
    },
    auditLog: { create: vi.fn().mockResolvedValue({}) },
    product: { findMany: vi.fn().mockImplementation(async (a) => idRows(a)) },
    productPackage: { findMany: vi.fn().mockImplementation(async (a) => idRows(a)) },
    category: { findMany: vi.fn().mockImplementation(async (a) => idRows(a)) },
    subcategory: { findMany: vi.fn().mockImplementation(async (a) => idRows(a)) },
  };
}

function runWith(tx: ReturnType<typeof makeTx>) {
  mockPrisma.$transaction.mockImplementation(
    async (callback: (client: unknown) => Promise<unknown>) => callback(tx),
  );
}

const thresholdValue = { enabled: true, amount: "250.0000" };

beforeEach(() => {
  vi.clearAllMocks();
});

describe("G6a upsertMerchantSetting", () => {
  it("creates the row and one audit entry in the same transaction", async () => {
    const tx = makeTx(null);
    runWith(tx);

    const result = await upsertMerchantSetting(
      "FREE_SHIPPING_THRESHOLD",
      thresholdValue,
      "launch offer",
      ACTOR,
    );

    expect(result.changed).toBe(true);
    expect(result.setting.status).toBe("OK");
    expect(tx.$executeRaw).toHaveBeenCalledTimes(1);
    expect(tx.systemSetting.create).toHaveBeenCalledTimes(1);
    expect(tx.auditLog.create).toHaveBeenCalledTimes(1);
    const audit = tx.auditLog.create.mock.calls[0]![0].data;
    expect(audit).toMatchObject({
      actorEmployeeId: "employee-1",
      action: "MERCHANT_SETTING_CREATED",
      module: "merchant-settings",
      entityType: "SystemSetting",
      entityId: "setting-1",
      reason: "launch offer",
      ipAddress: "10.0.0.1",
      userAgent: "vitest",
      newValues: { key: "FREE_SHIPPING_THRESHOLD", value: thresholdValue },
    });
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it("updates with old and new values in the audit entry", async () => {
    const old = { enabled: true, amount: "100.0000" };
    const tx = makeTx({
      id: "setting-9",
      key: "FREE_SHIPPING_THRESHOLD",
      value: old,
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    });
    runWith(tx);

    const result = await upsertMerchantSetting(
      "FREE_SHIPPING_THRESHOLD",
      thresholdValue,
      null,
      ACTOR,
    );

    expect(result.changed).toBe(true);
    expect(tx.systemSetting.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "setting-9" } }),
    );
    const audit = tx.auditLog.create.mock.calls[0]![0].data;
    expect(audit.action).toBe("MERCHANT_SETTING_UPDATED");
    expect(audit.oldValues).toEqual({
      key: "FREE_SHIPPING_THRESHOLD",
      value: old,
    });
    expect(audit.newValues).toEqual({
      key: "FREE_SHIPPING_THRESHOLD",
      value: thresholdValue,
    });
    expect(audit.reason).toBeNull();
  });

  it("returns changed=false with no write and no audit for an identical value", async () => {
    const tx = makeTx({
      id: "setting-9",
      key: "FREE_SHIPPING_THRESHOLD",
      value: { amount: "250.0000", enabled: true },
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    });
    runWith(tx);

    const result = await upsertMerchantSetting(
      "FREE_SHIPPING_THRESHOLD",
      thresholdValue,
      "again",
      ACTOR,
    );

    expect(result.changed).toBe(false);
    expect(tx.systemSetting.update).not.toHaveBeenCalled();
    expect(tx.systemSetting.create).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("generates a fresh server-side configVersion and ignores any prior one", async () => {
    const incentives = {
      product: { enabled: false, productIds: [] },
    };
    const first = makeTx({
      id: "s",
      key: "ONLINE_PAYMENT_INCENTIVES",
      value: { configVersion: "client-or-old", product: { enabled: true, type: "PERCENTAGE", value: "5.0000", productIds: [] } },
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    });
    runWith(first);
    await upsertMerchantSetting("ONLINE_PAYMENT_INCENTIVES", incentives, null, ACTOR);
    const stored = first.systemSetting.update.mock.calls[0]![0].data.value as {
      configVersion: string;
    };
    expect(stored.configVersion).not.toBe("client-or-old");
    expect(stored.configVersion).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z-[0-9a-f]{8}$/);
    expect(generateConfigVersion()).not.toBe(generateConfigVersion());
  });

  it("does not bump the version when only configVersion differs", async () => {
    const incentives = { product: { enabled: false, productIds: [] } };
    const tx = makeTx({
      id: "s",
      key: "ONLINE_PAYMENT_INCENTIVES",
      value: { configVersion: "v-old", ...incentives },
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    });
    runWith(tx);
    const result = await upsertMerchantSetting("ONLINE_PAYMENT_INCENTIVES", incentives, null, ACTOR);
    expect(result.changed).toBe(false);
    expect(result.setting.configVersion).toBe("v-old");
  });

  it("rejects selector ids that do not exist and writes nothing", async () => {
    const tx = makeTx(null, ["prod-1"]);
    runWith(tx);

    await expect(
      upsertMerchantSetting(
        "PRODUCT_FREE_SHIPPING",
        {
          enabled: true,
          productIds: ["prod-1", "prod-missing"],
          categoryIds: ["cat-missing"],
          productPackageIds: [],
          subcategoryIds: [],
          excludeProductIds: [],
          excludeProductPackageIds: [],
          excludeCategoryIds: [],
          excludeSubcategoryIds: [],
        },
        null,
        ACTOR,
      ),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "SETTING_REFERENCE_NOT_FOUND",
    });
    expect(tx.systemSetting.create).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it("checks references across product, package, category, subcategory and both incentives", async () => {
    const tx = makeTx(null, ["p", "k", "c", "s", "x"]);
    runWith(tx);
    await upsertMerchantSetting(
      "ONLINE_PAYMENT_INCENTIVES",
      {
        product: {
          enabled: true,
          type: "PERCENTAGE",
          value: "5.0000",
          productIds: ["p"],
          productPackageIds: ["k"],
          categoryIds: [],
          subcategoryIds: [],
          excludeProductIds: [],
          excludeProductPackageIds: [],
          excludeCategoryIds: ["c"],
          excludeSubcategoryIds: [],
        },
        shipping: {
          enabled: false,
          productIds: ["x"],
          productPackageIds: [],
          categoryIds: [],
          subcategoryIds: ["s"],
          excludeProductIds: [],
          excludeProductPackageIds: [],
          excludeCategoryIds: [],
          excludeSubcategoryIds: [],
        },
      },
      null,
      ACTOR,
    );
    expect(tx.product.findMany.mock.calls[0]![0].where.id.in.sort()).toEqual(["p", "x"]);
    expect(tx.productPackage.findMany).toHaveBeenCalledTimes(1);
    expect(tx.category.findMany).toHaveBeenCalledTimes(1);
    expect(tx.subcategory.findMany).toHaveBeenCalledTimes(1);
    expect(tx.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it("propagates an audit failure so the transaction rolls back", async () => {
    const tx = makeTx(null);
    tx.auditLog.create.mockRejectedValueOnce(new Error("audit down"));
    runWith(tx);

    await expect(
      upsertMerchantSetting("FREE_SHIPPING_THRESHOLD", thresholdValue, null, ACTOR),
    ).rejects.toThrow("audit down");
    expect(tx.systemSetting.create).toHaveBeenCalledTimes(1);
  });
});

describe("G6a listMerchantSettings", () => {
  it("returns the managed keys even when none are configured", async () => {
    mockPrisma.systemSetting.findMany.mockResolvedValue([]);
    vi.stubEnv("PAYMENT_VODAFONE_CASH_DESTINATION", "");
    vi.stubEnv("PAYMENT_INSTAPAY_DESTINATION", "");
    const states = await listMerchantSettings().finally(() => vi.unstubAllEnvs());
    const keys = [
      "ONLINE_PAYMENT_INCENTIVES",
      "FREE_SHIPPING_THRESHOLD",
      "PRODUCT_FREE_SHIPPING",
      "ONLINE_PAYMENT_DESTINATIONS",
    ];
    expect(states.map((state) => state.key)).toEqual(keys);
    expect(states.every((state) => state.status === "MISSING")).toBe(true);
    const where = mockPrisma.systemSetting.findMany.mock.calls[0]![0].where;
    expect(where.key.in).toEqual(keys);
  });
});
