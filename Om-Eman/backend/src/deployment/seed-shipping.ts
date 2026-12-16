import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import type { ILocationDatasetPayload } from "../modules/locations/types.js";

async function ensureDataset(db: Client, { dataset }: ILocationDatasetPayload): Promise<string> {
  const { key, name, source, counts } = dataset;
  const active = await db.query<{ id: string; key: string }>(`
    SELECT id, key FROM "LocationDataset" WHERE "isActive" ORDER BY "sourceUpdatedAt" DESC LIMIT 1
  `);
  const current = active.rows[0];
  if (current && !/^EGYPT_ADMIN_\d{8}$/.test(current.key)) {
    throw new Error("Unexpected active location dataset; refusing to replace it");
  }
  if (current && current.key > key) throw new Error("A newer Egypt dataset is already active");
  if (current?.key === key) return current.id;

  // Keep the dataset identity across revisions so existing governorate prices stay linked.
  const id = current?.id ?? randomUUID();
  const result = await db.query<{ id: string }>(`
    INSERT INTO "LocationDataset" (id, key, name, "sourceName", "sourceUrl", license,
      "licenseUrl", "sourceUpdatedAt", counts, "isActive", "updatedAt")
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,now())
    ON CONFLICT (id) DO UPDATE SET key = EXCLUDED.key, name = EXCLUDED.name,
      "sourceName" = EXCLUDED."sourceName", "sourceUrl" = EXCLUDED."sourceUrl",
      license = EXCLUDED.license, "licenseUrl" = EXCLUDED."licenseUrl",
      "sourceUpdatedAt" = EXCLUDED."sourceUpdatedAt", counts = EXCLUDED.counts, "updatedAt" = now()
    RETURNING id
  `, [id, key, name, source.name, source.url, source.license, source.licenseUrl, source.updatedAt, counts]);
  if (!result.rows[0]) throw new Error("Could not prepare Egypt dataset");
  return result.rows[0].id;
}

export async function seedShipping(db: Client, source: ILocationDatasetPayload) {
  const datasetId = await ensureDataset(db, source);
  const { locations, dataset } = source;
  const records = JSON.stringify(locations);
  const inserted = await db.query(`
    INSERT INTO "Location" (id, "datasetId", "externalId", "parentId", type, "nameAr", "nameEn", slug, "updatedAt")
    SELECT id, $1, id, "parentId", upper(type)::"ELocationType", "nameAr", "nameEn", slug, now()
    FROM jsonb_to_recordset($2::jsonb) AS r(id text, "parentId" text, type text,
      "nameAr" text, "nameEn" text, slug text)
    ON CONFLICT ("datasetId", "externalId") DO NOTHING
  `, [datasetId, records]);

  const verified = await db.query<{ total: number }>(`
    SELECT count(*)::int AS total FROM "Location" l
    JOIN jsonb_to_recordset($2::jsonb) AS r(id text, "parentId" text, type text)
      ON l.id = r.id AND l."externalId" = r.id AND l.type::text = upper(r.type)
        AND l."parentId" IS NOT DISTINCT FROM r."parentId"
    WHERE l."datasetId" = $1 AND l."isActive" AND btrim(l."nameAr") <> '' AND btrim(l."nameEn") <> ''
  `, [datasetId, records]);
  if (verified.rows[0]?.total !== locations.length || dataset.counts.governorate !== 27) {
    throw new Error("Missing, inactive or inconsistent Egypt locations");
  }

  const price = await db.query(`
    INSERT INTO "ShippingPricingConfig" (id, "datasetId", "countryCode", "baseCost", "updatedAt")
    VALUES ($1, $2, 'EG', 75.0000, now()) ON CONFLICT ("countryCode") DO NOTHING
  `, [randomUUID(), datasetId]);
  const config = await db.query(`
    SELECT id FROM "ShippingPricingConfig" WHERE "countryCode" = 'EG' AND "datasetId" = $1 AND "baseCost" >= 0
  `, [datasetId]);
  if (!config.rowCount) throw new Error("Invalid Egypt shipping configuration or dataset mismatch");

  const carrier = await db.query(`
    INSERT INTO "ShippingCarrier" (id, name, code, "updatedAt")
    SELECT $1, 'البريد المصري', 'EGYPT_POST', now()
    WHERE NOT EXISTS (SELECT 1 FROM "ShippingCarrier")
    ON CONFLICT (code) DO NOTHING
  `, [randomUUID()]);
  return { dataset: dataset.key, verified: locations.length, inserted: inserted.rowCount,
    baseCreated: price.rowCount === 1, carrierCreated: carrier.rowCount === 1 };
}
