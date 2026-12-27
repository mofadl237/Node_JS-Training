import type { EEmployeeRole } from "@prisma/client";
import { ForbiddenError } from "../shared/errors.js";

const STAFF_READ = /^\/(?:auth\/me|admin-views\/(?:new-orders|orders(?:\/[^/]+)?)|shipping-carriers|orders\/branch\/packages)$/;
const STAFF_WRITE = /^\/(?:orders\/(?:branch\/(?:quote|create)|[^/]+\/status)|shipments(?:\/[^/]+\/status)?)$/;
const PRIVATE = /^\/(?:operations|employees|reports|audit-logs|system-settings|document-sequences|notifications|order-items|admin-views\/(?:overview|payments\/summary))(?:\/|$)/;

export function checkEmployeeAccess(role: EEmployeeRole, method: string, originalUrl: string): void {
  if (role === "OWNER") return;
  const path = (originalUrl.split("?")[0] ?? "").toLowerCase().replace(/\/{2,}/g, "/").replace(/^\/api(?=\/)/, "").replace(/\/$/, "");
  const staffAllowed = method === "GET" ? STAFF_READ.test(path) : method === "POST" && STAFF_WRITE.test(path);
  const rawDocuments = /^\/(?:orders|invoices)(?:\/[^/]+)?$/.test(path) && (method === "GET" || method === "HEAD" || method === "PATCH");
  if (PRIVATE.test(path) || rawDocuments || /^\/invoice-lines(?:\/|$)/.test(path) || (role === "STAFF" && !staffAllowed)) {
    throw new ForbiddenError("This operation requires more permissions", "FORBIDDEN");
  }
}
