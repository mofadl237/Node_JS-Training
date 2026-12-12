/**
 * SystemSetting keys that carry customer-facing financial promises.
 *
 * They are read by the checkout engine and may only be written through the
 * validated, audited `/merchant-settings` API. The generic `/system-settings`
 * CRUD and the audit-log reader use this module to keep them out of reach.
 */
export const ONLINE_PAYMENT_DESTINATIONS_KEY = "ONLINE_PAYMENT_DESTINATIONS";

export const MANAGED_SETTING_KEYS = [
  "ONLINE_PAYMENT_INCENTIVES",
  "FREE_SHIPPING_THRESHOLD",
  "PRODUCT_FREE_SHIPPING",
  ONLINE_PAYMENT_DESTINATIONS_KEY,
] as const;

export type TManagedSettingKey = (typeof MANAGED_SETTING_KEYS)[number];

// AuditLog.module value for every managed-setting change.
export const MERCHANT_SETTINGS_AUDIT_MODULE = "merchant-settings";

export const MANAGED_SETTING_ERROR_CODE = "SETTING_KEY_MANAGED";

const MANAGED_SET: ReadonlySet<string> = new Set(MANAGED_SETTING_KEYS);

export function isManagedSettingKey(key: string): key is TManagedSettingKey {
  return MANAGED_SET.has(key);
}
