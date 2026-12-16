import { BadRequestError } from "../../shared/errors.js";
import type { ITransactionClient } from "../../services/document-number.service.js";
import { locationDatasetCountsSchema } from "./validation.js";
import { readLocationSource } from "./source.js";
import type {
  ILocationDatasetPayload,
  ILocationDatasetResponse,
  ILocationResponse,
  TLocationType,
} from "./types.js";

const typeMap: Record<string, TLocationType> = {
  GOVERNORATE: "governorate",
  DISTRICT: "district",
  SHIYAKHA: "shiyakha",
};

function toLocationType(value: string): TLocationType {
  const mapped = typeMap[value];
  if (!mapped) {
    throw new BadRequestError("Unknown location type", "LOCATION_TYPE_UNKNOWN");
  }
  return mapped;
}

async function findActiveDataset(
  client: ITransactionClient,
): Promise<{ id: string; data: ILocationDatasetResponse }> {
  const row = await client.locationDataset.findFirst({
    where: { isActive: true },
    orderBy: { sourceUpdatedAt: "desc" },
    select: {
      id: true,
      key: true,
      name: true,
      sourceName: true,
      sourceUrl: true,
      license: true,
      licenseUrl: true,
      sourceUpdatedAt: true,
      counts: true,
    },
  });

  if (!row) {
    throw new BadRequestError(
      "Egypt location dataset is not seeded",
      "LOCATION_DATASET_NOT_CONFIGURED",
    );
  }

  return {
    id: row.id,
    data: {
      key: row.key,
      name: row.name,
      source: {
        name: row.sourceName,
        url: row.sourceUrl,
        license: row.license,
        licenseUrl: row.licenseUrl,
        updatedAt: row.sourceUpdatedAt.toISOString(),
      },
      counts: locationDatasetCountsSchema.parse(row.counts),
    },
  };
}

export async function getActiveLocationDatasetId(
  client: ITransactionClient,
): Promise<string> {
  return (await findActiveDataset(client)).id;
}

export async function getStoreLocations(client: ITransactionClient): Promise<ILocationDatasetPayload> {
  try {
    return await getActiveLocationDataset(client);
  } catch (error) {
    if (typeof error !== "object" || !error || !("code" in error) ||
        (error.code !== "P2021" && error.code !== "LOCATION_DATASET_NOT_CONFIGURED")) {
      throw error;
    }
    return readLocationSource();
  }
}

export async function getActiveLocationDataset(
  client: ITransactionClient,
): Promise<ILocationDatasetPayload> {
  const active = await findActiveDataset(client);
  const rows = await client.location.findMany({
    where: { datasetId: active.id, isActive: true },
    orderBy: [{ type: "asc" }, { nameEn: "asc" }],
    select: {
      id: true,
      parentId: true,
      type: true,
      nameAr: true,
      nameEn: true,
      slug: true,
    },
  });

  const locations: ILocationResponse[] = rows.map((row) => ({
    id: row.id,
    parentId: row.parentId,
    type: toLocationType(row.type),
    nameAr: row.nameAr,
    nameEn: row.nameEn,
    slug: row.slug,
  }));

  return { dataset: active.data, locations };
}

export async function findGovernorateIdByName(
  client: ITransactionClient,
  name: string,
): Promise<{ datasetId: string; locationId: string } | null> {
  const active = await findActiveDataset(client);
  const location = await client.location.findFirst({
    where: {
      datasetId: active.id,
      isActive: true,
      type: "GOVERNORATE",
      OR: [
        { nameEn: { equals: name, mode: "insensitive" } },
        { nameAr: { equals: name, mode: "insensitive" } },
      ],
    },
    select: { id: true },
  });
  return location ? { datasetId: active.id, locationId: location.id } : null;
}

export async function listGovernorateLocations(
  client: ITransactionClient,
): Promise<ILocationResponse[]> {
  const active = await findActiveDataset(client);
  const rows = await client.location.findMany({
    where: { datasetId: active.id, isActive: true, type: "GOVERNORATE" },
    orderBy: { nameEn: "asc" },
    select: {
      id: true,
      parentId: true,
      type: true,
      nameAr: true,
      nameEn: true,
      slug: true,
    },
  });
  return rows.map((row) => ({
    id: row.id,
    parentId: row.parentId,
    type: toLocationType(row.type),
    nameAr: row.nameAr,
    nameEn: row.nameEn,
    slug: row.slug,
  }));
}
