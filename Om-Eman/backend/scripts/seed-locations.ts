import { prisma } from "../src/config/prisma.js";
import { readLocationSource } from "../src/modules/locations/source.js";
import type { TLocationType } from "../src/modules/locations/types.js";

const typeMap = {
  governorate: "GOVERNORATE",
  district: "DISTRICT",
  shiyakha: "SHIYAKHA",
} as const;

const typeOrder: Record<TLocationType, number> = {
  governorate: 0,
  district: 1,
  shiyakha: 2,
};

async function main(): Promise<void> {
  const { dataset, locations } = await readLocationSource();
  const { key } = dataset;
  const sorted = [...locations].sort(
    (a, b) => typeOrder[a.type] - typeOrder[b.type],
  );

  await prisma.$transaction(async (tx) => {
    await tx.locationDataset.updateMany({
      where: { key: { not: key } },
      data: { isActive: false },
    });
    const datasetRow = await tx.locationDataset.upsert({
      where: { key },
      update: {
        name: dataset.name,
        sourceName: dataset.source.name,
        sourceUrl: dataset.source.url,
        license: dataset.source.license,
        licenseUrl: dataset.source.licenseUrl,
        sourceUpdatedAt: new Date(dataset.source.updatedAt),
        counts: { ...dataset.counts },
        isActive: true,
      },
      create: {
        key,
        name: dataset.name,
        sourceName: dataset.source.name,
        sourceUrl: dataset.source.url,
        license: dataset.source.license,
        licenseUrl: dataset.source.licenseUrl,
        sourceUpdatedAt: new Date(dataset.source.updatedAt),
        counts: { ...dataset.counts },
        isActive: true,
      },
      select: { id: true },
    });

    for (const location of sorted) {
      await tx.location.upsert({
        where: {
          datasetId_externalId: {
            datasetId: datasetRow.id,
            externalId: location.id,
          },
        },
        update: {
          id: location.id,
          parentId: location.parentId,
          type: typeMap[location.type],
          nameAr: location.nameAr,
          nameEn: location.nameEn,
          slug: location.slug,
          isActive: true,
        },
        create: {
          id: location.id,
          datasetId: datasetRow.id,
          externalId: location.id,
          parentId: location.parentId,
          type: typeMap[location.type],
          nameAr: location.nameAr,
          nameEn: location.nameEn,
          slug: location.slug,
          isActive: true,
        },
      });
    }

    await tx.location.updateMany({
      where: {
        datasetId: datasetRow.id,
        id: { notIn: locations.map((location) => location.id) },
      },
      data: { isActive: false },
    });
  }, { timeout: 120_000 });

  console.log(
    `Egypt locations ready: ${dataset.counts.governorate} governorates, ${dataset.counts.district} districts, ${dataset.counts.shiyakha} shiyakhas.`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error("Location seed failed:", error instanceof Error ? error.message : error);
    await prisma.$disconnect();
    process.exit(1);
  });
