import { describe, expect, it } from "vitest";
import {
  buildAdminOrderViewApiUrl,
  buildAdminOrdersPath,
  normalizeAdminOrdersQuery,
} from "@/lib/adminOrdersQuery";
import {
  buildAdminPaymentsPath,
  normalizeAdminPaymentsQuery,
} from "@/lib/adminPaymentsQuery";

describe("G1 admin orders query", () => {
  it("normalizes URL state to the backend query", () => {
    const query = normalizeAdminOrdersQuery({
      status: "PREPARING",
      paymentStatus: "PROOF_UPLOADED",
      from: "2026-12-01",
      to: "2026-12-10",
      q: "  OM-100  ",
      page: "3",
    });
    expect(query).toMatchObject({
      status: "PREPARING",
      paymentStatus: "PROOF_UPLOADED",
      createdFrom: "2026-12-01T00:00:00.000Z",
      createdTo: "2026-12-10T23:59:59.999Z",
      q: "OM-100",
      page: 3,
      limit: 20,
    });
  });

  it("drops an invalid date range and bad page instead of throwing", () => {
    const query = normalizeAdminOrdersQuery({
      from: "2026-12-20",
      to: "2026-12-01",
      page: "0",
      status: "UNKNOWN",
    });
    expect(query).toMatchObject({ createdFrom: undefined, createdTo: undefined, page: 1 });
    expect(query.status).toBeUndefined();
  });

  it("builds the backend path without leaking the URL field names", () => {
    const path = buildAdminOrdersPath(
      normalizeAdminOrdersQuery({ status: "RECEIVED", from: "2026-12-01", page: "2" }),
    );
    expect(path).toBe(
      "admin-views/orders?page=2&limit=20&status=RECEIVED&createdFrom=2026-12-01T00%3A00%3A00.000Z",
    );
    expect(path).not.toContain("from=");
  });

  it("encodes order ids in the detail URL", () => {
    expect(buildAdminOrderViewApiUrl("order-123")).toBe(
      "/api/admin/admin-views/orders/order-123",
    );
  });
});

describe("G1 admin payments query", () => {
  it("normalizes and builds the payments list request", () => {
    const query = normalizeAdminPaymentsQuery({
      status: "PROOF_UPLOADED",
      method: "ONLINE_TRANSFER",
      q: " OM-100 ",
      page: "2",
    });
    expect(query).toMatchObject({
      status: "PROOF_UPLOADED",
      method: "ONLINE_TRANSFER",
      q: "OM-100",
      page: 2,
      limit: 20,
    });
    expect(buildAdminPaymentsPath(query)).toBe(
      "payments?page=2&limit=20&q=OM-100&status=PROOF_UPLOADED&method=ONLINE_TRANSFER",
    );
  });
});
