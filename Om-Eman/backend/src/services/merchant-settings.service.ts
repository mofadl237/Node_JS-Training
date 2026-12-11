import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import {
  MANAGED_SETTING_KEYS,
  type TManagedSettingKey,
} from "../shared/managed-settings.js";
import { writeMerchantSettingAudit } from "./merchant-settings-audit.service.js";
import { assertSelectorReferencesExist } from "./merchant-settings-references.service.js";
import {
  toMerchantSettingState,
  type IMerchantSettingRow,
  type IMerchantSettingState,
} from "./merchant-settings-state.service.js";

export interface IMerchantSettingActor {
  employeeId: string;
  ipAddress: string | null;
  userAgent: string | null;
}

export interface IMerchantSettingWriteResult {
  setting: IMerchantSettingState;
  changed: boolean;
}

const rowSelect = {
  id: true,
  key: true,
  value: true,
  updatedAt: true,
} as const;

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (typeof value === "object" && value !== null) {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

// The version is generated here and only here (never read from the client).
// It is unique per change, so a quote issued before the change can never match.
export function generateConfigVersion(now: Date = new Date()): string {
  return `${now.toISOString()}-${randomUUID().slice(0, 8)}`;
}

function withoutVersion(value: unknown): unknown {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return value;
  }
  const { configVersion: _configVersion, version: _version, ...rest } =
    value as Record<string, unknown>;
  return rest;
}

export async function listMerchantSettings(): Promise<IMerchantSettingState[]> {
  const rows = await prisma.systemSetting.findMany({
    where: { key: { in: [...MANAGED_SETTING_KEYS] } },
    select: rowSelect,
  });
  const byKey = new Map(rows.map((row) => [row.key, row]));
  return MANAGED_SETTING_KEYS.map((key) =>
    toMerchantSettingState(key, byKey.get(key) ?? null),
  );
}

export async function getMerchantSetting(
  key: TManagedSettingKey,
): Promise<IMerchantSettingState> {
  const row = await prisma.systemSetting.findUnique({
    where: { key },
    select: rowSelect,
  });
  return toMerchantSettingState(key, row);
}

// `value` must already be the canonical output of parseManagedSettingValue.
export async function upsertMerchantSetting(
  key: TManagedSettingKey,
  value: Record<string, unknown>,
  reason: string | null,
  actor: IMerchantSettingActor,
): Promise<IMerchantSettingWriteResult> {
  return prisma.$transaction(async (tx) => {
    // Serializes writers of the same key, including the first insert.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`merchant-settings:${key}`}))`;

    const existing: IMerchantSettingRow | null =
      await tx.systemSetting.findUnique({ where: { key }, select: rowSelect });

    await assertSelectorReferencesExist(tx, key, value);

    if (
      existing !== null &&
      stableJson(withoutVersion(existing.value)) ===
        stableJson(withoutVersion(value))
    ) {
      return { setting: toMerchantSettingState(key, existing), changed: false };
    }

    const stored = (
      key === "ONLINE_PAYMENT_INCENTIVES"
        ? { ...value, configVersion: generateConfigVersion() }
        : value
    ) as Prisma.InputJsonValue;

    const saved: IMerchantSettingRow =
      existing === null
        ? await tx.systemSetting.create({
            data: { key, value: stored },
            select: rowSelect,
          })
        : await tx.systemSetting.update({
            where: { id: existing.id },
            data: { value: stored },
            select: rowSelect,
          });

    await writeMerchantSettingAudit(tx, {
      actorEmployeeId: actor.employeeId,
      action:
        existing === null
          ? "MERCHANT_SETTING_CREATED"
          : "MERCHANT_SETTING_UPDATED",
      settingId: saved.id,
      key,
      reason,
      oldValue:
        existing === null ? null : (existing.value as Prisma.InputJsonValue),
      newValue: stored,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    });

    return { setting: toMerchantSettingState(key, saved), changed: true };
  });
}
