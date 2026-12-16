import { Prisma } from "@prisma/client";
import { BadRequestError } from "../shared/errors.js";
import { readLocationSource } from "../modules/locations/source.js";
import { normalizeArabic } from "../utils/arabic/normalize-arabic.js";
import type { ITransactionClient } from "./document-number.service.js";

// Cheapest active tariff for the governorate/city pair. Missing tariff rows
// mean free shipping is NOT implied - it means the store has not configured
// that area yet, and callers must fail loudly instead of guessing.
//
// This is the single source of the pricing rule: checkout and the public
// shipping quote must resolve the exact same tariff.

export interface IResolvedShippingTariff {
  baseCost: Prisma.Decimal;
  etaMinDays: number;
  etaMaxDays: number;
}

export async function resolveShippingTariff(
  client: ITransactionClient,
  governorate: string,
  city: string,
): Promise<IResolvedShippingTariff> {
  const { locations } = await readLocationSource();
  const key = normalizeArabic(governorate);
  const region = locations.find((row) => row.type === "governorate" &&
    (normalizeArabic(row.nameEn) === key || normalizeArabic(row.nameAr) === key));
  const names = region ? [region.nameEn, region.nameAr] : [governorate];
  const cities = [city];
  if (region) {
    const matches = locations.filter((row) => row.parentId === region.id &&
      (row.nameEn === city || row.nameAr === city));
    if (matches.length === 1 && matches[0]) cities.push(matches[0].nameAr, matches[0].nameEn);
  }
  const tariffs = await client.shippingTariff.findMany({
    where: {
      isActive: true,
      OR: [
        { city: { in: cities } },
        { city: null },
      ],
      carrier: { isActive: true },
    },
    orderBy: { baseCost: "asc" },
    select: { governorate: true, baseCost: true, etaMinDays: true, etaMaxDays: true },
  });
  const normalized = names.map(normalizeArabic);
  const tariff = tariffs.find((row) => names.includes(row.governorate)) ??
    tariffs.find((row) => normalized.includes(normalizeArabic(row.governorate)));

  if (!tariff) {
    throw new BadRequestError(
      `No shipping tariff configured for ${governorate} / ${city}`,
      "SHIPPING_AREA_NOT_CONFIGURED",
    );
  }

  return { baseCost: tariff.baseCost, etaMinDays: tariff.etaMinDays, etaMaxDays: tariff.etaMaxDays };
}

export interface IShippingAreaCity {
  city: string | null;
  cost: string;
  etaMinDays: number | null;
  etaMaxDays: number | null;
}

export interface IShippingArea {
  governorate: string;
  cities: IShippingAreaCity[];
}

export async function listShippingAreas(client: ITransactionClient): Promise<IShippingArea[]> {
  const tariffs = await client.shippingTariff.findMany({
    where: { isActive: true, carrier: { isActive: true } },
    orderBy: [{ governorate: "asc" }, { baseCost: "asc" }],
    select: {
      governorate: true,
      city: true,
      baseCost: true,
      etaMinDays: true,
      etaMaxDays: true,
    },
  });

  const areaMap = new Map<string, IShippingArea>();
  const seenPairs = new Set<string>();

  for (const tariff of tariffs) {
    const pairKey = `${tariff.governorate}::${tariff.city ?? ""}`;
    // The query is ordered by baseCost ascending, so the first row per
    // (governorate, city) pair is the cheapest - keep it.
    if (seenPairs.has(pairKey)) continue;
    seenPairs.add(pairKey);

    let area = areaMap.get(tariff.governorate);
    if (!area) {
      area = { governorate: tariff.governorate, cities: [] };
      areaMap.set(tariff.governorate, area);
    }
    area.cities.push({
      city: tariff.city,
      cost: tariff.baseCost.toString(),
      etaMinDays: tariff.etaMinDays,
      etaMaxDays: tariff.etaMaxDays,
    });
  }

  return [...areaMap.values()].sort((a, b) =>
    a.governorate.localeCompare(b.governorate),
  );
}
