import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { BadRequestError, NotFoundError } from "../../shared/errors.js";
import type {
  IGovernoratePriceResponse,
  IShippingBasePriceResponse,
  IShippingPricingActor,
  IShippingPricingStateResponse,
} from "./types.js";
import type {
  ISaveGovernoratePriceInput,
  ISaveShippingBaseInput,
} from "./validation.js";

const COUNTRY_CODE = "EG";

async function activeDataset(client: Prisma.TransactionClient = prisma): Promise<{ id: string; key: string }> {
  const row = await client.locationDataset.findFirst({
    where: { isActive: true },
    orderBy: { sourceUpdatedAt: "desc" },
    select: { id: true, key: true },
  });
  if (!row) {
    throw new BadRequestError(
      "Egypt location dataset is not seeded",
      "LOCATION_DATASET_NOT_CONFIGURED",
    );
  }
  return row;
}

async function audit(
  tx: Prisma.TransactionClient,
  actor: IShippingPricingActor,
  action: string,
  entityId: string,
  newValues: Prisma.InputJsonObject,
): Promise<void> {
  await tx.auditLog.create({
    data: {
      actorEmployeeId: actor.employeeId,
      action,
      module: "shippingPricing",
      entityType: "ShippingPricingConfig",
      entityId,
      result: "SUCCESS",
      newValues,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
    },
  });
}

export async function getShippingPricingState(): Promise<IShippingPricingStateResponse> {
  const dataset = await activeDataset();
  const config = await prisma.shippingPricingConfig.findUnique({
    where: { countryCode: COUNTRY_CODE },
    select: {
      id: true,
      baseCost: true,
      etaMinDays: true,
      etaMaxDays: true,
      isActive: true,
      notes: true,
    },
  });
  const governorates = await prisma.location.findMany({
    where: { datasetId: dataset.id, type: "GOVERNORATE", isActive: true },
    orderBy: { nameEn: "asc" },
    select: { id: true, nameAr: true, nameEn: true },
  });
  const overrides = config
    ? await prisma.governorateShippingPrice.findMany({
        where: { configId: config.id, location: { datasetId: dataset.id, isActive: true } },
        include: {
          location: { select: { id: true, nameAr: true, nameEn: true } },
        },
        orderBy: { location: { nameEn: "asc" } },
      })
    : [];

  const base: IShippingBasePriceResponse | null = config
    ? {
        countryCode: COUNTRY_CODE,
        baseCost: config.baseCost.toString(),
        etaMinDays: config.etaMinDays,
        etaMaxDays: config.etaMaxDays,
        isActive: config.isActive,
        notes: config.notes,
        datasetKey: dataset.key,
      }
    : null;
  const pricedOverrides: IGovernoratePriceResponse[] = overrides.map((item) => ({
    locationId: item.location.id,
    nameAr: item.location.nameAr,
    nameEn: item.location.nameEn,
    baseCost: item.baseCost.toString(),
    etaMinDays: item.etaMinDays,
    etaMaxDays: item.etaMaxDays,
    isActive: item.isActive,
  }));

  return {
    configured: base !== null,
    base,
    overrides: pricedOverrides,
    governorates: governorates.map((item) => ({
      id: item.id,
      nameAr: item.nameAr,
      nameEn: item.nameEn,
    })),
  };
}

export async function saveShippingBasePrice(
  input: ISaveShippingBaseInput,
  actor: IShippingPricingActor,
): Promise<IShippingBasePriceResponse> {
  return prisma.$transaction(async (tx) => {
    const dataset = await activeDataset(tx);
    const cost = new Prisma.Decimal(input.baseCost);
    const row = await tx.shippingPricingConfig.upsert({
      where: { countryCode: COUNTRY_CODE },
      update: {
        datasetId: dataset.id,
        baseCost: cost,
        etaMinDays: input.etaMinDays,
        etaMaxDays: input.etaMaxDays,
        isActive: input.isActive,
        notes: input.notes ?? null,
      },
      create: {
        datasetId: dataset.id,
        countryCode: COUNTRY_CODE,
        baseCost: cost,
        etaMinDays: input.etaMinDays,
        etaMaxDays: input.etaMaxDays,
        isActive: input.isActive,
        notes: input.notes ?? null,
      },
      select: { id: true, isActive: true, notes: true },
    });
    await audit(tx, actor, "SHIPPING_BASE_PRICE_SAVED", row.id, {
      baseCost: cost.toString(),
      etaMinDays: input.etaMinDays,
      etaMaxDays: input.etaMaxDays,
      isActive: input.isActive,
    });
    return {
      countryCode: COUNTRY_CODE,
      baseCost: cost.toString(),
      etaMinDays: input.etaMinDays,
      etaMaxDays: input.etaMaxDays,
      isActive: row.isActive,
      notes: row.notes,
      datasetKey: dataset.key,
    };
  });
}

export async function saveGovernorateShippingPrice(
  locationId: string,
  input: ISaveGovernoratePriceInput,
  actor: IShippingPricingActor,
): Promise<IGovernoratePriceResponse> {
  return prisma.$transaction(async (tx) => {
    const dataset = await activeDataset(tx);
    const location = await tx.location.findFirst({
      where: {
        id: locationId,
        datasetId: dataset.id,
        type: { in: ["GOVERNORATE", "DISTRICT", "SHIYAKHA"] },
        isActive: true,
      },
      select: { id: true, type: true, nameAr: true, nameEn: true },
    });
    if (!location) {
      throw new NotFoundError("Shipping location not found", "LOCATION_NOT_FOUND");
    }
    const config = await tx.shippingPricingConfig.findUnique({
      where: { countryCode: COUNTRY_CODE },
      select: { id: true },
    });
    if (!config) {
      throw new BadRequestError(
        "Base shipping price is not configured",
        "SHIPPING_PRICING_NOT_CONFIGURED",
      );
    }
    const cost = new Prisma.Decimal(input.baseCost);
    await tx.governorateShippingPrice.upsert({
      where: {
        configId_locationId: { configId: config.id, locationId },
      },
      update: {
        baseCost: cost,
        etaMinDays: input.etaMinDays,
        etaMaxDays: input.etaMaxDays,
        isActive: input.isActive,
      },
      create: {
        configId: config.id,
        locationId,
        baseCost: cost,
        etaMinDays: input.etaMinDays,
        etaMaxDays: input.etaMaxDays,
        isActive: input.isActive,
      },
    });
    await audit(tx, actor, `${location.type}_SHIPPING_PRICE_SAVED`, locationId, {
      baseCost: cost.toString(),
      etaMinDays: input.etaMinDays,
      etaMaxDays: input.etaMaxDays,
      isActive: input.isActive,
    });
    return {
      locationId,
      nameAr: location.nameAr,
      nameEn: location.nameEn,
      baseCost: cost.toString(),
      etaMinDays: input.etaMinDays,
      etaMaxDays: input.etaMaxDays,
      isActive: input.isActive,
    };
  });
}
