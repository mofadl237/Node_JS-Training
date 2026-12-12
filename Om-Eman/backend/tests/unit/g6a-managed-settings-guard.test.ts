import { readFileSync } from "node:fs";
import path from "node:path";
import { EEmployeeRole } from "@prisma/client";
import type { Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IAuthRequest } from "../../src/middlewares/auth.middleware.js";
import { authorize } from "../../src/middlewares/role.middleware.js";

const mockPrisma = vi.hoisted(() => ({
  systemSetting: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  auditLog: { findMany: vi.fn(), findUnique: vi.fn(), count: vi.fn() },
  $transaction: vi.fn(async (operations: Array<Promise<unknown>>) =>
    Promise.all(operations),
  ),
}));

vi.mock("../../src/config/prisma.js", () => ({ prisma: mockPrisma }));

const { SystemSettingService } = await import(
  "../../src/modules/systemSetting/service.js"
);
const { AuditLogService } = await import(
  "../../src/modules/auditLog/service.js"
);
const { StoreSettingsService } = await import(
  "../../src/modules/store/settings/service.js"
);
const { MerchantSettingsController } = await import("../../src/modules/merchantSettings/controller.js");

const root = process.cwd();
const read = (relativePath: string): string =>
  readFileSync(path.join(root, relativePath), "utf8");

const MANAGED = [
  "ONLINE_PAYMENT_INCENTIVES",
  "FREE_SHIPPING_THRESHOLD",
  "PRODUCT_FREE_SHIPPING",
  "ONLINE_PAYMENT_DESTINATIONS",
];

beforeEach(() => {
  vi.clearAllMocks();
});

it("does not let ADMIN redirect online payments to a different account", async () => {
  const next = vi.fn();
  const request = {
    params: { key: "ONLINE_PAYMENT_DESTINATIONS" },
    employee: { role: EEmployeeRole.ADMIN },
    body: { value: { methods: [] } },
  } as unknown as IAuthRequest;
  await new MerchantSettingsController().put(request, {} as Response, next);
  expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403, code: "FORBIDDEN" }));
  expect(mockPrisma.$transaction).not.toHaveBeenCalled();
});

describe("G6a generic /system-settings cannot touch managed keys", () => {
  const service = new SystemSettingService();

  it("rejects create, rename-into, update and delete of a managed key with 409", async () => {
    for (const key of MANAGED) {
      await expect(
        service.create({ key, value: { enabled: true } }),
      ).rejects.toMatchObject({ statusCode: 409, code: "SETTING_KEY_MANAGED" });
      await expect(service.update("id-1", { key })).rejects.toMatchObject({
        statusCode: 409,
        code: "SETTING_KEY_MANAGED",
      });
    }
    mockPrisma.systemSetting.findUnique.mockResolvedValue({
      key: "FREE_SHIPPING_THRESHOLD",
    });
    await expect(
      service.update("id-1", { value: { amount: 1 } }),
    ).rejects.toMatchObject({ code: "SETTING_KEY_MANAGED" });
    await expect(service.remove("id-1")).rejects.toMatchObject({
      code: "SETTING_KEY_MANAGED",
    });
    expect(mockPrisma.systemSetting.create).not.toHaveBeenCalled();
    expect(mockPrisma.systemSetting.update).not.toHaveBeenCalled();
    expect(mockPrisma.systemSetting.delete).not.toHaveBeenCalled();
  });

  it("still writes other keys", async () => {
    mockPrisma.systemSetting.create.mockResolvedValue({ id: "n", key: "TAX_RATE" });
    mockPrisma.systemSetting.findUnique.mockResolvedValue({ key: "TAX_RATE" });
    mockPrisma.systemSetting.update.mockResolvedValue({ id: "n" });
    mockPrisma.systemSetting.delete.mockResolvedValue({});
    await service.create({ key: "TAX_RATE", value: { rate: 0.14 } });
    await service.update("n", { value: { rate: 0.15 } });
    await service.remove("n");
    expect(mockPrisma.systemSetting.create).toHaveBeenCalledTimes(1);
    expect(mockPrisma.systemSetting.update).toHaveBeenCalledTimes(1);
    expect(mockPrisma.systemSetting.delete).toHaveBeenCalledTimes(1);
  });

  it("hides managed keys from list and getById for every role", async () => {
    mockPrisma.systemSetting.findMany.mockResolvedValue([]);
    mockPrisma.systemSetting.count.mockResolvedValue(0);
    await service.list({ page: 1, limit: 20, sortBy: "createdAt", sortOrder: "desc", q: "SHIPPING" });
    const where = mockPrisma.systemSetting.findMany.mock.calls[0]![0].where;
    expect(where.key).toEqual({ notIn: MANAGED });
    expect(where.OR).toBeDefined();

    mockPrisma.systemSetting.findUnique.mockResolvedValue({
      id: "x",
      key: "ONLINE_PAYMENT_INCENTIVES",
      value: { product: {} },
    });
    await expect(service.getById("x")).rejects.toMatchObject({
      statusCode: 409,
      code: "SETTING_KEY_MANAGED",
    });
  });
});

describe("G6a audit trail of managed settings is hidden from STAFF", () => {
  const service = new AuditLogService();
  const query = { page: 1, limit: 20, sortBy: "createdAt", sortOrder: "desc" } as never;

  beforeEach(() => {
    mockPrisma.auditLog.findMany.mockResolvedValue([]);
    mockPrisma.auditLog.count.mockResolvedValue(0);
  });

  it("excludes module merchant-settings for STAFF and an unknown role", async () => {
    for (const role of [EEmployeeRole.STAFF, undefined]) {
      mockPrisma.auditLog.findMany.mockClear();
      await service.list(query, role);
      expect(mockPrisma.auditLog.findMany.mock.calls[0]![0].where.module).toEqual({
        not: "merchant-settings",
      });
    }
  });

  it("does not filter for OWNER and ADMIN", async () => {
    for (const role of [EEmployeeRole.OWNER, EEmployeeRole.ADMIN]) {
      mockPrisma.auditLog.findMany.mockClear();
      await service.list(query, role);
      expect(mockPrisma.auditLog.findMany.mock.calls[0]![0].where.module).toBeUndefined();
    }
  });

  it("returns 404 for a managed audit row to STAFF, the row to OWNER/ADMIN", async () => {
    const row = { id: "a1", module: "merchant-settings", newValues: { secret: 1 } };
    mockPrisma.auditLog.findUnique.mockResolvedValue(row);
    await expect(service.getById("a1", EEmployeeRole.STAFF)).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(service.getById("a1", EEmployeeRole.OWNER)).resolves.toBe(row);
    await expect(service.getById("a1", EEmployeeRole.ADMIN)).resolves.toBe(row);
    mockPrisma.auditLog.findUnique.mockResolvedValue({ id: "a2", module: "payments" });
    await expect(service.getById("a2", EEmployeeRole.STAFF)).resolves.toMatchObject({
      id: "a2",
    });
  });

  it("passes the role from the JWT in the generated controller", () => {
    const controller = read("src/modules/auditLog/controller.ts");
    expect(controller).toContain("(req as IAuthRequest).employee?.role");
  });
});

describe("G6a /merchant-settings wiring", () => {
  const router = read("src/modules/merchantSettings/router.ts");

  it("allows OWNER and ADMIN only, on all three routes", () => {
    expect(router.match(/authorize\(EEmployeeRole\.OWNER, EEmployeeRole\.ADMIN\)/g)).toHaveLength(3);
    expect(router).not.toContain("EEmployeeRole.STAFF");
    expect(router.match(/authenticate,/g)).toHaveLength(3);
    expect(router).toContain("validateBody(putMerchantSettingBodySchema)");
    expect(router).toContain("validateMerchantSettingValue");
    expect(router).toContain("validateParams(merchantSettingKeyParamSchema)");
  });

  it("rejects STAFF in the authorize middleware", () => {
    const guard = authorize(EEmployeeRole.OWNER, EEmployeeRole.ADMIN);
    const staff = { employee: { id: "e", email: "s@x", role: EEmployeeRole.STAFF } } as IAuthRequest;
    expect(() => guard(staff, {} as never, vi.fn())).toThrowError(/permission/);
    const next = vi.fn();
    for (const role of [EEmployeeRole.OWNER, EEmployeeRole.ADMIN]) {
      guard({ employee: { id: "e", email: "o@x", role } } as IAuthRequest, {} as never, next);
    }
    expect(next).toHaveBeenCalledTimes(2);
  });

  it("takes the actor from the JWT and request metadata", () => {
    const controller = read("src/modules/merchantSettings/controller.ts");
    expect(controller).toContain("req.employee!.id");
    expect(controller).toContain('req.get("user-agent")');
    expect(controller).not.toContain("req.body.configVersion");
  });

  it("is a preserved module mounted by the generator and the index", () => {
    const generator = read("scripts/generate-modules.ts");
    expect(generator).toContain('"merchantSettings",');
    expect(generator).toContain('router.use("/merchant-settings", merchantSettingsRouter);');
    const index = read("src/modules/index.ts");
    expect(index).toContain('router.use("/merchant-settings", merchantSettingsRouter);');
    expect(generator).toContain("isManagedSettingKey");
    expect(generator).toContain("MERCHANT_SETTINGS_AUDIT_MODULE");
  });

  it("documents the three operations in Swagger", () => {
    const swagger = read("src/config/swagger-merchant-settings.ts");
    for (const operationId of ["listMerchantSettings", "getMerchantSetting", "putMerchantSetting"]) {
      expect(swagger).toContain(operationId);
    }
    expect(read("src/config/swagger.ts")).toContain("buildMerchantSettingsPaths()");
  });
});

describe("G6a public store settings only announce what checkout applies", () => {
  async function threshold(value: unknown): Promise<string | null> {
    mockPrisma.systemSetting.findMany.mockResolvedValue([
      { key: "FREE_SHIPPING_THRESHOLD", value },
    ]);
    const result = await new StoreSettingsService().getPublic();
    return result.freeShippingThreshold;
  }

  it("returns null for a disabled or invalid threshold", async () => {
    expect(await threshold({ enabled: false, amount: 250 })).toBeNull();
    expect(await threshold({ enabled: true, amount: -1 })).toBeNull();
    expect(await threshold({ enabled: true })).toBeNull();
    expect(await threshold("250")).toBeNull();
    expect(await threshold(undefined)).toBeNull();
  });

  it("accepts the legacy number and the canonical decimal string", async () => {
    expect(await threshold({ enabled: true, amount: 250 })).toBe("250.0000");
    expect(await threshold({ amount: 250 })).toBe("250.0000");
    expect(await threshold({ enabled: true, amount: "250.0000" })).toBe("250.0000");
    expect(await threshold({ enabled: true, amount: "0" })).toBe("0.0000");
  });
});
