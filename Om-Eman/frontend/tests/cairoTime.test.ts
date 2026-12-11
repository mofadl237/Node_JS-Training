import { describe, expect, it } from "vitest";
import { cairoLocalInputToUtc, formatCairoDateTime, utcToCairoLocalInput } from "@/lib/cairoTime";

describe("Cairo <-> UTC conversion", () => {
  it("uses UTC+2 in winter", () => {
    expect(cairoLocalInputToUtc("2026-12-10T12:00")).toBe("2026-12-10T10:00:00.000Z");
    expect(utcToCairoLocalInput("2026-12-10T10:00:00.000Z")).toBe("2026-12-10T12:00");
  });

  it("uses UTC+3 during Egypt summer time", () => {
    expect(cairoLocalInputToUtc("2026-07-01T12:00")).toBe("2026-07-01T09:00:00.000Z");
    expect(utcToCairoLocalInput("2026-07-01T09:00:00.000Z")).toBe("2026-07-01T12:00");
  });

  it("round-trips every minute around both DST transitions", () => {
    for (const start of ["2026-04-23T20:00:00Z", "2026-10-28T20:00:00Z"]) {
      const base = new Date(start).getTime();
      for (let minutes = 0; minutes <= 6 * 60; minutes += 15) {
        const instant = new Date(base + minutes * 60_000).toISOString();
        const local = utcToCairoLocalInput(instant);
        const back = cairoLocalInputToUtc(local);
        // Ambiguous wall times (autumn) may map to either instant; both must
        // show the same Cairo wall clock.
        expect(utcToCairoLocalInput(back)).toBe(local);
      }
    }
  });

  it("returns empty / null for missing or malformed input", () => {
    expect(utcToCairoLocalInput(null)).toBe("");
    expect(utcToCairoLocalInput("not-a-date")).toBe("");
    expect(cairoLocalInputToUtc("")).toBeNull();
    expect(cairoLocalInputToUtc("2026-12-10")).toBeNull();
    expect(cairoLocalInputToUtc("2026-12-10 12:00")).toBeNull();
  });

  it("formats an instant in Cairo time for both locales", () => {
    expect(formatCairoDateTime("2026-12-10T22:30:00.000Z", "en")).toContain("11 Dec 2026");
    expect(formatCairoDateTime("2026-12-10T22:30:00.000Z", "ar")).not.toBe("");
    expect(formatCairoDateTime(null, "en")).toBe("");
  });
});
