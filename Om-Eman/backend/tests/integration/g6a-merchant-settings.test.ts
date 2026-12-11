import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EEmployeeRole, Prisma } from "@prisma/client";
import { prisma, isDatabaseUp } from "../helpers/db.js";
import {
  getMerchantSetting,
  upsertMerchantSetting,
} from "../../src/services/merchant-settings.service.js";
import { parseManagedSettingValue } from "../../src/modules/merchantSettings/validation.js";
import { loadOnlinePaymentIncentivesConfig } from "../../src/services/online-payment-incentives-config.service.js";
import { computeCheckoutTotals } from "../../src/services/checkout-totals.service.js";
import { SystemSettingService } from "../../src/modules/systemSetting/service.js";
import { MANAGED_SETTING_KEYS } from "../../src/shared/managed-settings.js";

const isDbUp = await isDatabaseUp();
const runId = String(Date.now()).slice(-9);
const governorate = `G6-${runId}`;
const city = `G6-City-${runId}`;

const previous = new Map<string, Prisma.JsonValue>();
let employeeId = "";
let categoryId = "";
let subcategoryId = "";
let productId = "";
let packageId = "";
let carrierId = "";

function actor(id = employeeId) {
  return { employeeId: id, ipAddress: "127.0.0.1", userAgent: "g6a-test" };
}

async function put(
  key: (typeof MANAGED_SETTING_KEYS)[number],
  value: unknown,
  reason: string | null = null,
) {
  return upsertMerchantSetting(
    key,
    parseManagedSettingValue(key, value),
    reason,
    actor(),
  );
}

async function resetKey(key: string): Promise<void> {
  await prisma.systemSetting.deleteMany({ where: { key } });
}

function audits(key: string) {
  return prisma.auditLog.findMany({
    where: { actorEmployeeId: employeeId, module: "merchant-settings" },
    orderBy: { createdAt: "asc" },
  }).then((rows) =>
    rows.filter((row) => (row.newValues as { key?: string }).key === key),
  );
}

const productIncentive = (extra: Record<string, unknown> = {}) => ({
  product: { enabled: true, type: "PERCENTAGE", value: 10, ...extra },
});

describe.skipIf(!isDbUp)("G6a merchant settings (integration)", () => {
  beforeAll(async () => {
    const rows = await prisma.systemSetting.findMany({
      where: { key: { in: [...MANAGED_SETTING_KEYS] } },
    });
    for (const row of rows) previous.set(row.key, row.value);
    await prisma.systemSetting.deleteMany({
      where: { key: { in: [...MANAGED_SETTING_KEYS] } },
    });

    const employee = await prisma.employee.create({
      data: {
        fullName: "ZZ G6a Owner",
        email: `zz-g6a-${runId}@example.test`,
        passwordHash: "zz-test-hash",
        role: EEmployeeRole.OWNER,
      },
    });
    employeeId = employee.id;
    const category = await prisma.category.create({
      data: { nameAr: `G6 Cat ${runId}`, slug: `g6-cat-${runId}` },
    });
    categoryId = category.id;
    const sub = await prisma.subcategory.create({
      data: { categoryId, nameAr: `G6 Sub ${runId}`, slug: `g6-sub-${runId}` },
    });
    subcategoryId = sub.id;
    const product = await prisma.product.create({
      data: {
        primarySubcategoryId: subcategoryId,
        nameAr: `G6 Product ${runId}`,
        slug: `g6-product-${runId}`,
        packages: {
          create: {
            sku: `G6-${runId}`,
            sizeValue: 1,
            sizeUnit: "PIECE",
            sellingPrice: 100,
            isActive: true,
            isPublished: true,
          },
        },
      },
      include: { packages: true },
    });
    productId = product.id;
    packageId = product.packages[0]!.id;
    const carrier = await prisma.shippingCarrier.create({
      data: {
        name: `G6 Carrier ${runId}`,
        code: `G6-${runId}`,
        isActive: true,
        tariffs: {
          create: {
            governorate,
            city,
            baseCost: new Prisma.Decimal(50),
            etaMinDays: 2,
            etaMaxDays: 4,
            isActive: true,
          },
        },
      },
    });
    carrierId = carrier.id;
  });

  afterAll(async () => {
    await prisma.$transaction(
      async (tx) => {
        await tx.$executeRawUnsafe("SET session_replication_role = replica");
        await tx.auditLog.deleteMany({ where: { actorEmployeeId: employeeId } });
        await tx.systemSetting.deleteMany({
          where: { key: { in: [...MANAGED_SETTING_KEYS] } },
        });
        for (const [key, value] of previous) {
          await tx.systemSetting.create({
            data: { key, value: value as Prisma.InputJsonValue },
          });
        }
        await tx.shippingCarrier.deleteMany({ where: { id: carrierId } });
        await tx.product.deleteMany({ where: { id: productId } });
        await tx.subcategory.deleteMany({ where: { id: subcategoryId } });
        await tx.category.deleteMany({ where: { id: categoryId } });
        await tx.employee.deleteMany({ where: { id: employeeId } });
        await tx.$executeRawUnsafe("SET session_replication_role = DEFAULT");
      },
      { timeout: 30_000, maxWait: 30_000 },
    );
  });

  it("creates, updates and audits atomically, with a server-generated version", async () => {
    await resetKey("ONLINE_PAYMENT_INCENTIVES");
    const created = await put("ONLINE_PAYMENT_INCENTIVES", productIncentive(), "first");
    expect(created.changed).toBe(true);
    expect(created.setting.status).toBe("OK");
    expect(created.setting.parts).toEqual({ product: "OK", shipping: "MISSING" });
    const v1 = created.setting.configVersion;
    expect(v1).toMatch(/Z-[0-9a-f]{8}$/);

    const updated = await put("ONLINE_PAYMENT_INCENTIVES", productIncentive({ value: 15 }));
    expect(updated.changed).toBe(true);
    expect(updated.setting.configVersion).not.toBe(v1);

    const rows = await audits("ONLINE_PAYMENT_INCENTIVES");
    expect(rows.map((row) => row.action)).toEqual([
      "MERCHANT_SETTING_CREATED",
      "MERCHANT_SETTING_UPDATED",
    ]);
    expect(rows[0]!.reason).toBe("first");
    expect(rows[0]!.oldValues).toBeNull();
    expect(rows[1]!.actorEmployeeId).toBe(employeeId);
    expect(rows[1]!.ipAddress).toBe("127.0.0.1");
    expect((rows[1]!.oldValues as { value: { product: { value: string } } }).value.product.value).toBe("10.0000");
    expect((rows[1]!.newValues as { value: { product: { value: string } } }).value.product.value).toBe("15.0000");
  });

  it("does not write or audit an identical value", async () => {
    await resetKey("FREE_SHIPPING_THRESHOLD");
    await put("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: 300 });
    const again = await put("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: "300" });
    expect(again.changed).toBe(false);
    expect(await audits("FREE_SHIPPING_THRESHOLD")).toHaveLength(1);
    expect((await getMerchantSetting("FREE_SHIPPING_THRESHOLD")).status).toBe("OK");
  });

  it("rejects unknown selector ids without changing the row or auditing", async () => {
    await resetKey("PRODUCT_FREE_SHIPPING");
    await expect(
      put("PRODUCT_FREE_SHIPPING", { enabled: true, productIds: [productId, "zz-nope"] }),
    ).rejects.toMatchObject({ code: "SETTING_REFERENCE_NOT_FOUND" });
    expect((await getMerchantSetting("PRODUCT_FREE_SHIPPING")).status).toBe("MISSING");
    expect(await audits("PRODUCT_FREE_SHIPPING")).toHaveLength(0);

    const saved = await put("PRODUCT_FREE_SHIPPING", {
      enabled: true,
      productIds: [productId],
      productPackageIds: [packageId],
      categoryIds: [categoryId],
      subcategoryIds: [subcategoryId],
    });
    expect(saved.setting.status).toBe("OK");
  });

  it("rolls the whole write back when the audit entry cannot be written", async () => {
    await resetKey("FREE_SHIPPING_THRESHOLD");
    await expect(
      upsertMerchantSetting(
        "FREE_SHIPPING_THRESHOLD",
        parseManagedSettingValue("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: 5 }),
        null,
        actor("zz-missing-employee"),
      ),
    ).rejects.toBeDefined();
    expect((await getMerchantSetting("FREE_SHIPPING_THRESHOLD")).status).toBe("MISSING");
  });

  it("serializes concurrent first writes: no unique-key crash, one CREATED and one UPDATED", async () => {
    await resetKey("FREE_SHIPPING_THRESHOLD");
    const before = (await audits("FREE_SHIPPING_THRESHOLD")).length;
    const results = await Promise.all([
      put("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: 111 }),
      put("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: 222 }),
    ]);
    expect(results.every((result) => result.changed)).toBe(true);
    const rows = (await audits("FREE_SHIPPING_THRESHOLD")).slice(before);
    expect(rows.map((row) => row.action).sort()).toEqual([
      "MERCHANT_SETTING_CREATED",
      "MERCHANT_SETTING_UPDATED",
    ]);
    const final = await getMerchantSetting("FREE_SHIPPING_THRESHOLD");
    expect(["111.0000", "222.0000"]).toContain(
      (final.value as { amount: string }).amount,
    );
  });

  it("makes the checkout engine apply exactly what was saved, and COD never", async () => {
    await resetKey("ONLINE_PAYMENT_INCENTIVES");
    await put("ONLINE_PAYMENT_INCENTIVES", productIncentive({ categoryIds: [categoryId] }));
    const config = await loadOnlinePaymentIncentivesConfig(prisma);
    expect(config.product.status).toBe("OK");
    expect(config.configVersion).toBe(
      (await getMerchantSetting("ONLINE_PAYMENT_INCENTIVES")).configVersion,
    );

    const input = {
      customerId: "g6a-test-customer",
      subtotal: new Prisma.Decimal(100),
      address: { governorate, city, street: "Street 1" },
      items: [
        {
          productId,
          productPackageId: packageId,
          categoryId,
          subcategoryId,
          lineTotal: new Prisma.Decimal(100),
        },
      ],
    };
    const online = await computeCheckoutTotals(prisma, { ...input, paymentMethod: "ONLINE_TRANSFER" });
    const cod = await computeCheckoutTotals(prisma, { ...input, paymentMethod: "COD" });
    expect(online.onlinePaymentProductDiscount.toFixed(4)).toBe("10.0000");
    expect(cod.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");

    await put("ONLINE_PAYMENT_INCENTIVES", { product: { enabled: false } });
    const off = await computeCheckoutTotals(prisma, { ...input, paymentMethod: "ONLINE_TRANSFER" });
    expect(off.onlinePaymentProductDiscount.toFixed(4)).toBe("0.0000");
  });

  it("blocks every generic /system-settings write of a managed key and leaves the row intact", async () => {
    await put("FREE_SHIPPING_THRESHOLD", { enabled: true, amount: 400 });
    const service = new SystemSettingService();
    const row = await prisma.systemSetting.findUniqueOrThrow({
      where: { key: "FREE_SHIPPING_THRESHOLD" },
    });
    await expect(service.update(row.id, { value: { enabled: true, amount: 1 } })).rejects.toMatchObject({ code: "SETTING_KEY_MANAGED" });
    await expect(service.update(row.id, { key: "TAX_RATE" })).rejects.toMatchObject({ code: "SETTING_KEY_MANAGED" });
    await expect(service.remove(row.id)).rejects.toMatchObject({ code: "SETTING_KEY_MANAGED" });
    await expect(service.getById(row.id)).rejects.toMatchObject({ code: "SETTING_KEY_MANAGED" });
    await expect(
      service.create({ key: "PRODUCT_FREE_SHIPPING", value: { enabled: true } }),
    ).rejects.toMatchObject({ code: "SETTING_KEY_MANAGED" });
    const list = await service.list({ page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" });
    expect(list.items.some((item) => (MANAGED_SETTING_KEYS as readonly string[]).includes(item.key))).toBe(false);
    const after = await prisma.systemSetting.findUniqueOrThrow({ where: { id: row.id } });
    expect(after.value).toEqual({ enabled: true, amount: "400.0000" });
  });
});
