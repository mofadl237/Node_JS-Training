import { describe, expect, it } from "vitest";
import {
  buildProductStatusChangeBody,
  canRunProductStatusAction,
} from "@/lib/productStatusActions";

const now = "2026-01-01T00:00:00.000Z";

describe("productStatusActions", () => {
  it("allows only valid source statuses", () => {
    expect(canRunProductStatusAction("activate", "DRAFT")).toBe(true);
    expect(canRunProductStatusAction("activate", "INACTIVE")).toBe(true);
    expect(canRunProductStatusAction("activate", "ARCHIVED")).toBe(false);
    expect(canRunProductStatusAction("restore", "ARCHIVED")).toBe(true);
    expect(canRunProductStatusAction("archive", "ACTIVE")).toBe(true);
  });

  it("preserves the first publishedAt when activating", () => {
    expect(
      buildProductStatusChangeBody("activate", {
        now,
        publishedAt: "2025-05-01T00:00:00.000Z",
      }),
    ).toEqual({
      status: "ACTIVE",
      publishedAt: "2025-05-01T00:00:00.000Z",
      archivedAt: null,
    });
    expect(buildProductStatusChangeBody("activate", { now })).toMatchObject({
      status: "ACTIVE",
      publishedAt: now,
    });
  });

  it("archives and restores with the expected timestamps", () => {
    expect(buildProductStatusChangeBody("archive", { now })).toEqual({
      status: "ARCHIVED",
      archivedAt: now,
    });
    expect(buildProductStatusChangeBody("restore", { now })).toEqual({
      status: "INACTIVE",
      archivedAt: null,
    });
  });
});
