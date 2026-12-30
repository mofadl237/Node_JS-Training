import { Prisma } from "@prisma/client";
import { BadRequestError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import {
  findGovernorateIdByName,
  listGovernorateLocations,
} from "../modules/locations/service.js";
import { listShippingAreas, resolveShippingTariff, type IShippingArea } from "./shipping.service.js";

export type TShippingPriceSource = "BASE" | "GOVERNORATE_OVERRIDE" | "DISTRICT_OVERRIDE" | "SHIYAKHA_OVERRIDE" | "TARIFF";

export interface IResolvedShippingPrice {
  baseCost: Prisma.Decimal;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  source: TShippingPriceSource;
}

async function hasPricingTable(client: ITransactionClient): Promise<boolean> {
  // A missing-table query would abort the PostgreSQL checkout transaction.
  const [row] = await client.$queryRaw<{ available: boolean }[]>`
    SELECT to_regclass('"ShippingPricingConfig"') IS NOT NULL AS available
  `;
  return row?.available !== false;
}

async function childLocation(client: ITransactionClient, datasetId: string, parentId: string,
  type: "DISTRICT" | "SHIYAKHA", name: string, selectedId?: string) {
  const term = { equals: name.trim(), mode: "insensitive" } as const;
  const matches = await client.location.findMany({
    where: { datasetId, parentId, type, isActive: true, ...(selectedId ? { id: selectedId } : {}),
      OR: [{ nameAr: term }, { nameEn: term }] },
    select: { id: true }, take: 2,
  });
  if (matches.length > 1 || (selectedId && !matches.length)) {
    throw new BadRequestError("Select the shipping area again", "INVALID_SHIPPING_LOCATION");
  }
  return matches[0]?.id;
}

export async function resolveShippingPrice(
  client: ITransactionClient,
  governorate: string,
  city: string,
  district?: string,
  centerId?: string,
  villageId?: string,
): Promise<IResolvedShippingPrice> {
  if (!(await hasPricingTable(client))) {
    const tariff = await resolveShippingTariff(client, governorate, city);
    return { ...tariff, source: "TARIFF" };
  }
  const config = await client.shippingPricingConfig.findUnique({
    where: { countryCode: "EG" },
    select: {
      id: true,
      baseCost: true,
      etaMinDays: true,
      etaMaxDays: true,
      isActive: true,
    },
  });

  if (!config || !config.isActive) {
    throw new BadRequestError(
      "Base shipping price is not configured",
      "SHIPPING_PRICING_NOT_CONFIGURED",
    );
  }

  const match = await findGovernorateIdByName(client, governorate);
  const price: IResolvedShippingPrice = {
    baseCost: config.baseCost,
    etaMinDays: config.etaMinDays,
    etaMaxDays: config.etaMaxDays,
    source: "BASE",
  };
  if (!match && (centerId || villageId)) throw new BadRequestError("Invalid governorate", "INVALID_SHIPPING_LOCATION");
  if (!match) return price;
  const center = await childLocation(client, match.datasetId, match.locationId, "DISTRICT", city, centerId);
  if (villageId && (!center || !district?.trim())) throw new BadRequestError("Invalid village", "INVALID_SHIPPING_LOCATION");
  const village = center && district?.trim()
    ? await childLocation(client, match.datasetId, center, "SHIYAKHA", district, villageId) : undefined;
  const path = [match.locationId, center, village].filter((id): id is string => !!id);
  const rules = await client.governorateShippingPrice.findMany({
    where: { configId: config.id, locationId: { in: path }, isActive: true },
    select: { locationId: true, baseCost: true, etaMinDays: true, etaMaxDays: true },
  });
  for (const id of path) {
    const rule = rules.find(row => row.locationId === id);
    if (!rule) continue;
    price.baseCost = rule.baseCost;
    price.etaMinDays = rule.etaMinDays ?? price.etaMinDays;
    price.etaMaxDays = rule.etaMaxDays ?? price.etaMaxDays;
    price.source = id === village ? "SHIYAKHA_OVERRIDE" : id === center ? "DISTRICT_OVERRIDE" : "GOVERNORATE_OVERRIDE";
  }
  return price;
}

export async function listPricedShippingAreas(
  client: ITransactionClient,
): Promise<IShippingArea[]> {
  if (!(await hasPricingTable(client))) return listShippingAreas(client);
  const config = await client.shippingPricingConfig.findUnique({
    where: { countryCode: "EG" },
    select: { id: true, isActive: true, baseCost: true, etaMinDays: true, etaMaxDays: true },
  });
  if (!config || !config.isActive) return [];

  const governorates = await listGovernorateLocations(client);
  const overrides = await client.governorateShippingPrice.findMany({
    where: { configId: config.id, isActive: true },
    select: {
      locationId: true,
      baseCost: true,
      etaMinDays: true,
      etaMaxDays: true,
    },
  });
  const overrideMap = new Map(overrides.map((item) => [item.locationId, item]));

  return governorates.map((location) => {
    const override = overrideMap.get(location.id);
    return {
      governorate: location.nameEn,
      cities: [
        {
          city: null,
          cost: (override?.baseCost ?? config.baseCost).toString(),
          etaMinDays: override?.etaMinDays ?? config.etaMinDays,
          etaMaxDays: override?.etaMaxDays ?? config.etaMaxDays,
        },
      ],
    };
  });
}
