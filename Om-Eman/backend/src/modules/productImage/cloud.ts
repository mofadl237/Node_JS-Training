import { v2 as cloud } from "cloudinary";
import { z } from "zod";
import { env } from "../../config/env.js";
import { prisma } from "../../config/prisma.js";
import { ConflictError } from "../../shared/errors.js";

cloud.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
const base = `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/upload/`;
function asset(url: string) {
  if (!url.startsWith(base)) return null;
  return /^(?:v\d+\/)?(om-eman\/products\/[\w-]+)\.[a-z0-9]+(?:\?.*)?$/i.exec(url.slice(base.length))?.[1] ?? null;
}

export async function destroyUnused(url: string, exceptId?: string) {
  const key = asset(url);
  if (!key) return;
  const match = { contains: `/${key}.` };
  const references = await Promise.all([
    prisma.productImage.count({ where: { url: match, ...(exceptId ? { id: { not: exceptId } } : {}) } }),
    prisma.category.count({ where: { imageUrl: match } }), prisma.subcategory.count({ where: { imageUrl: match } }),
    prisma.banner.count({ where: { imageUrl: match } }),
  ]);
  if (references.some(Boolean)) return;
  const result: unknown = await cloud.uploader.destroy(key, { invalidate: true });
  if (!z.object({ result: z.enum(["ok", "not found"]) }).safeParse(result).success) {
    throw new ConflictError("Cloudinary deletion failed", "CLOUD_DELETE_FAILED");
  }
}

interface IPhoto { id: string; productId: string; url: string }

function lookupId(url: string) {
  if (!url.startsWith(base)) return null;
  const path = url.slice(base.length).split(/[?#]/)[0] ?? "";
  const versioned = /(?:^|\/)v\d+\/(.+)$/.exec(path)?.[1];
  const original = versioned ?? path;
  if (!/^(?:[\w-]+\/)*[\w.-]+\.[a-z0-9]+$/i.test(original)) return null;
  return original.replace(/\.[a-z0-9]+$/i, "");
}

async function removeMissing(productId: string, rows: IPhoto[]) {
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${productId}))`;
    const deleted = await tx.productImage.deleteMany({ where: { productId, OR: rows.map(({ id, url }) => ({ id, url })) } });
    const next = await tx.productImage.findFirst({ where: { productId }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { id: "asc" }] });
    if (next && !next.isPrimary) await tx.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
    return deleted.count;
  });
}

export async function reconcileImages(productId?: string) {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new ConflictError("Cloudinary unavailable", "UPLOADS_NOT_CONFIGURED");
  }
  let lastId = "";
  let removed = 0;
  while (true) {
    const photos: IPhoto[] = await prisma.productImage.findMany({
      where: { ...(productId ? { productId } : {}), id: { gt: lastId }, OR: [{ url: { startsWith: base } }, { url: "" }] },
      select: { id: true, productId: true, url: true }, orderBy: { id: "asc" }, take: 50,
    });
    const last = photos.at(-1);
    if (!last) break;
    lastId = last.id;
    const keys = [...new Set(photos.map(row => lookupId(row.url)).filter((key): key is string => !!key))];
    const missing = new Set(keys);
    if (keys.length) {
      const result = z.object({ resources: z.array(z.object({ public_id: z.string() })), next_cursor: z.never().optional() })
        .parse(await cloud.api.resources_by_ids(keys, { resource_type: "image", type: "upload", max_results: 100 }));
      for (const row of result.resources) missing.delete(row.public_id);
    }
    const groups = new Map<string, IPhoto[]>();
    for (const row of photos) {
      const key = lookupId(row.url);
      if (row.url && (!key || !missing.has(key))) continue;
      const group = groups.get(row.productId) ?? [];
      group.push(row);
      groups.set(row.productId, group);
    }
    for (const [id, rows] of groups) removed += await removeMissing(id, rows);
    if (photos.length < 50) break;
  }
  if (!productId) return { removed };
  const remaining = await prisma.productImage.findMany({ where: { productId }, select: { id: true } });
  return { removed, remainingIds: remaining.map(row => row.id) };
}
