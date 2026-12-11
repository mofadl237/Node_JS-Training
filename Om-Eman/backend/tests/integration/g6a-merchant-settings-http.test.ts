import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EEmployeeRole, Prisma } from "@prisma/client";
import { prisma, isDatabaseUp } from "../helpers/db.js";
import app from "../../src/app.js";
import { signToken } from "../../src/utils/jwt.js";
import { MANAGED_SETTING_KEYS } from "../../src/shared/managed-settings.js";

const isDbUp = await isDatabaseUp();
const runId = String(Date.now()).slice(-9);

const previous = new Map<string, Prisma.JsonValue>();
const employeeIds: string[] = [];
const tokens: Record<"OWNER" | "ADMIN" | "STAFF", string> = {
  OWNER: "",
  ADMIN: "",
  STAFF: "",
};
let server: Server;
let baseUrl = "";

async function createEmployee(role: EEmployeeRole): Promise<string> {
  const employee = await prisma.employee.create({
    data: {
      fullName: `ZZ G6a ${role}`,
      email: `zz-g6a-http-${role.toLowerCase()}-${runId}@example.test`,
      passwordHash: "zz-test-hash",
      role,
    },
  });
  employeeIds.push(employee.id);
  return signToken({ employeeId: employee.id, email: employee.email, role });
}

interface IHttpResult {
  status: number;
  body: Record<string, any>;
}

async function call(
  method: string,
  path: string,
  role: keyof typeof tokens | null,
  body?: unknown,
): Promise<IHttpResult> {
  const response = await fetch(`${baseUrl}/api${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(role ? { authorization: `Bearer ${tokens[role]}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: response.status, body: (await response.json()) as Record<string, any> };
}

describe.skipIf(!isDbUp)("G6a merchant settings over HTTP (integration)", () => {
  beforeAll(async () => {
    const rows = await prisma.systemSetting.findMany({
      where: { key: { in: [...MANAGED_SETTING_KEYS] } },
    });
    for (const row of rows) previous.set(row.key, row.value);
    await prisma.systemSetting.deleteMany({
      where: { key: { in: [...MANAGED_SETTING_KEYS] } },
    });
    tokens.OWNER = await createEmployee(EEmployeeRole.OWNER);
    tokens.ADMIN = await createEmployee(EEmployeeRole.ADMIN);
    tokens.STAFF = await createEmployee(EEmployeeRole.STAFF);
    server = app.listen(0);
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await prisma.$transaction(
      async (tx) => {
        await tx.$executeRawUnsafe("SET session_replication_role = replica");
        await tx.auditLog.deleteMany({ where: { actorEmployeeId: { in: employeeIds } } });
        await tx.systemSetting.deleteMany({
          where: { key: { in: [...MANAGED_SETTING_KEYS] } },
        });
        for (const [key, value] of previous) {
          await tx.systemSetting.create({ data: { key, value: value as Prisma.InputJsonValue } });
        }
        await tx.employee.deleteMany({ where: { id: { in: employeeIds } } });
        await tx.$executeRawUnsafe("SET session_replication_role = DEFAULT");
      },
      { timeout: 30_000, maxWait: 30_000 },
    );
  });

  it("requires authentication and refuses STAFF on every merchant-settings route", async () => {
    expect((await call("GET", "/merchant-settings", null)).status).toBe(401);
    for (const [method, path, body] of [
      ["GET", "/merchant-settings", undefined],
      ["GET", "/merchant-settings/FREE_SHIPPING_THRESHOLD", undefined],
      ["PUT", "/merchant-settings/FREE_SHIPPING_THRESHOLD", { value: { enabled: false } }],
    ] as const) {
      const result = await call(method, path, "STAFF", body);
      expect(result.status).toBe(403);
      expect(result.body.code).toBe("FORBIDDEN");
    }
    expect(
      await prisma.systemSetting.count({ where: { key: "FREE_SHIPPING_THRESHOLD" } }),
    ).toBe(0);
  });

  it("lists the three keys for ADMIN and rejects an unmanaged key", async () => {
    const list = await call("GET", "/merchant-settings", "ADMIN");
    expect(list.status).toBe(200);
    expect(list.body.data.map((item: { key: string }) => item.key)).toEqual([...MANAGED_SETTING_KEYS]);
    expect(list.body.data.every((item: { status: string }) => item.status === "MISSING")).toBe(true);
    expect((await call("GET", "/merchant-settings/TAX_RATE", "OWNER")).status).toBe(400);
    expect((await call("PUT", "/merchant-settings/TAX_RATE", "OWNER", { value: {} })).status).toBe(400);
  });

  it("rejects invalid bodies with 400 and changes nothing", async () => {
    const path = "/merchant-settings/ONLINE_PAYMENT_INCENTIVES";
    const bad = [
      { value: { product: { enabled: true, type: "PERCENTAGE", value: 0 } } },
      { value: { product: { enabled: true, type: "PERCENTAGE", value: 10 }, configVersion: "mine" } },
      { value: { product: { enabled: true, type: "PERCENTAGE", value: 101 } } },
      { value: {} },
      { value: { product: { enabled: true, type: "PERCENTAGE", value: 10 } }, extra: 1 },
      {},
    ];
    for (const body of bad) {
      const result = await call("PUT", path, "OWNER", body);
      expect(result.status).toBe(400);
      expect(result.body.code).toBe("VALIDATION_ERROR");
    }
    const reference = await call("PUT", path, "OWNER", {
      value: { product: { enabled: true, type: "PERCENTAGE", value: 10, productIds: ["zz-nope"] } },
    });
    expect(reference.status).toBe(400);
    expect(reference.body.code).toBe("SETTING_REFERENCE_NOT_FOUND");
    expect((await call("GET", path, "OWNER")).body.data.status).toBe("MISSING");
  });

  it("saves, audits, reports unchanged, and lets the public API respect enabled", async () => {
    const path = "/merchant-settings/FREE_SHIPPING_THRESHOLD";
    const saved = await call("PUT", path, "ADMIN", {
      value: { enabled: true, amount: 350 },
      reason: "winter",
    });
    expect(saved.status).toBe(200);
    expect(saved.body.data.changed).toBe(true);
    expect(saved.body.data.setting.status).toBe("OK");
    expect((await call("PUT", path, "ADMIN", { value: { enabled: true, amount: "350.0000" } })).body.data.changed).toBe(false);

    const publicOn = await call("GET", "/store/settings", null);
    expect(publicOn.body.data.freeShippingThreshold).toBe("350.0000");
    await call("PUT", path, "OWNER", { value: { enabled: false, amount: 350 } });
    const publicOff = await call("GET", "/store/settings", null);
    expect(publicOff.body.data.freeShippingThreshold).toBeNull();
  });

  it("keeps managed keys out of /system-settings and their audit rows away from STAFF", async () => {
    const row = await prisma.systemSetting.findUniqueOrThrow({
      where: { key: "FREE_SHIPPING_THRESHOLD" },
    });

    const blockedCreate = await call("POST", "/system-settings", "ADMIN", {
      key: "PRODUCT_FREE_SHIPPING",
      value: { enabled: true },
    });
    expect(blockedCreate.status).toBe(409);
    expect(blockedCreate.body.code).toBe("SETTING_KEY_MANAGED");
    expect((await call("PATCH", `/system-settings/${row.id}`, "OWNER", { value: { enabled: true, amount: 0 } })).status).toBe(409);
    expect((await call("DELETE", `/system-settings/${row.id}`, "OWNER")).status).toBe(409);
    expect((await call("GET", `/system-settings/${row.id}`, "STAFF")).status).toBe(409);

    const staffList = await call("GET", "/system-settings?limit=100", "STAFF");
    expect(staffList.status).toBe(200);
    expect(staffList.body.data.some((item: { key: string }) => (MANAGED_SETTING_KEYS as readonly string[]).includes(item.key))).toBe(false);

    const staffAudit = await call("GET", "/audit-logs?limit=100&q=MERCHANT_SETTING", "STAFF");
    expect(staffAudit.status).toBe(200);
    expect(staffAudit.body.data).toHaveLength(0);
    const ownerAudit = await call("GET", "/audit-logs?limit=100&q=MERCHANT_SETTING", "OWNER");
    const mine = ownerAudit.body.data.filter(
      (item: { actorEmployeeId: string }) => employeeIds.includes(item.actorEmployeeId),
    );
    expect(mine.length).toBeGreaterThanOrEqual(2);
    const auditId = mine[0].id as string;
    expect((await call("GET", `/audit-logs/${auditId}`, "STAFF")).status).toBe(404);
    expect((await call("GET", `/audit-logs/${auditId}`, "ADMIN")).status).toBe(200);
  });
});
