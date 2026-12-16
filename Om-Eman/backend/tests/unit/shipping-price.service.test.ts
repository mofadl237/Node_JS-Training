import { Prisma } from "@prisma/client";
import { describe, expect, it, vi } from "vitest";
import type { ITransactionClient } from "../../src/services/document-number.service.js";
import {
  listPricedShippingAreas,
  resolveShippingPrice,
} from "../../src/services/shipping-price.service.js";

const dataset = {
  id: "dataset-1",
  key: "EGYPT_ADMIN_20260908",
  name: "Egypt administrative divisions",
  sourceName: "open-admin-data/egypt-administrative-divisions",
  sourceUrl: "https://github.com/open-admin-data/egypt-administrative-divisions",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  sourceUpdatedAt: new Date("2026-09-08T00:00:00.000Z"),
  counts: { governorate: 27, district: 365, shiyakha: 5716 },
};

const config = {
  id: "config-1",
  baseCost: new Prisma.Decimal("35.5000"),
  etaMinDays: 2,
  etaMaxDays: 5,
  isActive: true,
};

function makeClient(options: {
  config?: typeof config | null;
  locationId?: string | null;
  override?: Record<string, unknown> | null;
  governorates?: Array<Record<string, unknown>>;
} = {}) {
  const client = {
    $queryRaw: vi.fn().mockResolvedValue([{ available: true }]),
    shippingTariff: { findMany: vi.fn().mockResolvedValue([]) },
    shippingPricingConfig: {
      findUnique: vi.fn().mockResolvedValue(
        options.config === undefined ? config : options.config,
      ),
      findMany: vi.fn().mockResolvedValue(options.governorates ?? []),
    },
    locationDataset: {
      findFirst: vi.fn().mockResolvedValue(dataset),
    },
    location: {
      findFirst: vi.fn().mockResolvedValue(
        options.locationId === undefined
          ? { id: "EG01" }
          : options.locationId
            ? { id: options.locationId }
            : null,
      ),
      findMany: vi.fn().mockResolvedValue(options.governorates ?? []),
    },
    governorateShippingPrice: {
      findUnique: vi.fn().mockResolvedValue(options.override ?? null),
      findMany: vi.fn().mockResolvedValue([]),
    },
  };
  return client;
}

describe("shipping price resolver", () => {
  it("uses the configured base price when there is no active governorate override", async () => {
    const client = makeClient({ override: { isActive: false } });

    const result = await resolveShippingPrice(
      client as unknown as ITransactionClient,
      "Cairo",
      "Nasr City",
    );

    expect(result.source).toBe("BASE");
    expect(result.baseCost.toFixed(4)).toBe("35.5000");
    expect(result.etaMinDays).toBe(2);
    expect(result.etaMaxDays).toBe(5);
  });

  it("uses an active governorate override when present", async () => {
    const client = makeClient({
      override: {
        isActive: true,
        baseCost: new Prisma.Decimal("42.0000"),
        etaMinDays: 3,
        etaMaxDays: 6,
      },
    });

    const result = await resolveShippingPrice(
      client as unknown as ITransactionClient,
      "القاهرة",
      "Nasr City",
    );

    expect(result.source).toBe("GOVERNORATE_OVERRIDE");
    expect(result.baseCost.toFixed(4)).toBe("42.0000");
    expect(client.governorateShippingPrice.findUnique).toHaveBeenCalledWith({
      where: {
        configId_locationId: { configId: "config-1", locationId: "EG01" },
      },
      select: {
        isActive: true,
        baseCost: true,
        etaMinDays: true,
        etaMaxDays: true,
      },
    });
  });

  it("fails closed when no active base config exists", async () => {
    const client = makeClient({ config: null });

    await expect(
      resolveShippingPrice(client as unknown as ITransactionClient, "Cairo", "Nasr City"),
    ).rejects.toMatchObject({ code: "SHIPPING_PRICING_NOT_CONFIGURED" });
    expect(client.shippingTariff.findMany).not.toHaveBeenCalled();
  });

  it("uses only active tariffs before migration and rejects unpriced addresses", async () => {
    const client = makeClient();
    client.$queryRaw.mockResolvedValue([{ available: false }]);
    client.shippingTariff.findMany.mockResolvedValueOnce([
      { governorate: "الجيزة", baseCost: new Prisma.Decimal(10) },
      { governorate: "القاهرة", baseCost: config.baseCost, etaMinDays: 1, etaMaxDays: 2 },
    ]);
    const tx = client as unknown as ITransactionClient;
    await expect(resolveShippingPrice(tx, "Cairo", "Nasr City")).resolves.toMatchObject({
      source: "TARIFF", baseCost: config.baseCost,
    });
    expect(client.shippingTariff.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ isActive: true, carrier: { isActive: true } }),
    }));
    await expect(resolveShippingPrice(tx, "Cairo", "Custom")).rejects.toMatchObject({ code: "SHIPPING_AREA_NOT_CONFIGURED" });
    expect(client.shippingPricingConfig.findUnique).not.toHaveBeenCalled();
  });

  it("lists all governorates with priced cities and does not invent prices", async () => {
    const client = makeClient();
    client.location.findMany.mockResolvedValue([
      {
        id: "EG01",
        parentId: null,
        type: "GOVERNORATE",
        nameAr: "القاهرة",
        nameEn: "Cairo",
        slug: "cairo",
      },
    ]);
    client.governorateShippingPrice.findMany.mockResolvedValue([
      {
        locationId: "EG01",
        baseCost: new Prisma.Decimal("42.0000"),
        etaMinDays: 3,
        etaMaxDays: 6,
      },
    ]);

    const areas = await listPricedShippingAreas(client as unknown as ITransactionClient);

    expect(areas).toEqual([
      {
        governorate: "Cairo",
        cities: [
          { city: null, cost: "42", etaMinDays: 3, etaMaxDays: 6 },
        ],
      },
    ]);
  });
});
