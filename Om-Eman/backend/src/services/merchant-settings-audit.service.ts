import { Prisma } from "@prisma/client";
import {
  MERCHANT_SETTINGS_AUDIT_MODULE,
  type TManagedSettingKey,
} from "../shared/managed-settings.js";
import type { ITransactionClient } from "./document-number.service.js";

export type TMerchantSettingAuditAction =
  | "MERCHANT_SETTING_CREATED"
  | "MERCHANT_SETTING_UPDATED";

export interface IMerchantSettingAuditEvent {
  actorEmployeeId: string;
  action: TMerchantSettingAuditAction;
  settingId: string;
  key: TManagedSettingKey;
  reason: string | null;
  oldValue: Prisma.InputJsonValue | null;
  newValue: Prisma.InputJsonValue;
  ipAddress?: string | null;
  userAgent?: string | null;
}

// Written inside the caller's transaction so the setting row and its audit
// entry commit (or roll back) together.
export async function writeMerchantSettingAudit(
  tx: ITransactionClient,
  event: IMerchantSettingAuditEvent,
): Promise<void> {
  await tx.auditLog.create({
    data: {
      actorEmployeeId: event.actorEmployeeId,
      action: event.action,
      module: MERCHANT_SETTINGS_AUDIT_MODULE,
      entityType: "SystemSetting",
      entityId: event.settingId,
      result: "SUCCESS",
      reason: event.reason,
      oldValues:
        event.oldValue === null
          ? Prisma.DbNull
          : { key: event.key, value: event.oldValue },
      newValues: { key: event.key, value: event.newValue },
      ipAddress: event.ipAddress ?? null,
      userAgent: event.userAgent ?? null,
    },
  });
}
