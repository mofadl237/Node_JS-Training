import { readFile } from "node:fs/promises";
import { z } from "zod";
import { locationDatasetSchema, locationResponseSchema } from "./validation.js";
import type { ILocationDatasetPayload } from "./types.js";

const sourceFile = new URL("../../../../frontend/data/egyptAdministrativeDivisions.json", import.meta.url);
const fileSchema = z.object({
  source: locationDatasetSchema.shape.source.extend({
    updatedAt: z.union([z.iso.date(), z.iso.datetime()]),
  }),
  counts: locationDatasetSchema.shape.counts,
  locations: z.array(locationResponseSchema).min(1),
});

let cached: ILocationDatasetPayload | undefined;

export async function readLocationSource(): Promise<ILocationDatasetPayload> {
  if (cached) return cached;
  const raw = JSON.parse(await readFile(sourceFile, "utf8")) as unknown;
  const { source, counts, locations } = fileSchema.parse(raw);
  const byId = new Map(locations.map((row) => [row.id, row.type]));
  if (byId.size !== locations.length) throw new Error("Duplicate location id");
  const actual = { governorate: 0, district: 0, shiyakha: 0 };
  for (const { id, parentId, type } of locations) {
    const expected = type === "district" ? "governorate" : "district";
    if (type === "governorate" ? parentId !== null : !parentId || byId.get(parentId) !== expected) {
      throw new Error(`Invalid location parent for ${id}`);
    }
    actual[type]++;
  }
  for (const type of ["governorate", "district", "shiyakha"] as const) {
    if (actual[type] !== counts[type]) throw new Error(`Count mismatch for ${type}`);
  }
  const updatedAt = new Date(source.updatedAt).toISOString();
  cached = {
    dataset: {
      key: `EGYPT_ADMIN_${updatedAt.slice(0, 10).replaceAll("-", "")}`,
      name: "Egypt administrative divisions",
      source: { ...source, updatedAt },
      counts,
    },
    locations,
  };
  return cached;
}
