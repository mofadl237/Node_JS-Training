import { Prisma } from "@prisma/client";
import { BadRequestError } from "../shared/errors.js";
import type { ITransactionClient } from "./document-number.service.js";
import {
  findGovernorateIdByName,
  listGovernorateLocations,
} from "../modules/locations/service.js";
import { listShippingAreas, resolveShippingTariff, type IShippingArea } from "./shipping.service.js";

export type TShippingPriceSource = "BASE" | "GOVERNORATE_OVERRIDE" | "TARIFF";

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

export async function resolveShippingPrice(
  client: ITransactionClient,
  governorate: string,
  city: string,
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
  const override = match
    ? await client.governorateShippingPrice.findUnique({
        where: {
          configId_locationId: {
            configId: config.id,
            locationId: match.locationId,
          },
        },
        select: {
          isActive: true,
          baseCost: true,
          etaMinDays: true,
          etaMaxDays: true,
        },
      })
    : null;

  if (override?.isActive) {
    return {
      baseCost: override.baseCost,
      etaMinDays: override.etaMinDays ?? config.etaMinDays,
      etaMaxDays: override.etaMaxDays ?? config.etaMaxDays,
      source: "GOVERNORATE_OVERRIDE",
    };
  }

  return {
    baseCost: config.baseCost,
    etaMinDays: config.etaMinDays,
    etaMaxDays: config.etaMaxDays,
    source: "BASE",
  };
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
