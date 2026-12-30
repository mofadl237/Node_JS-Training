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

export async function reconcileImages(productId: string) {
  const images = await prisma.productImage.findMany({ where: { productId }, select: { id: true, url: true } });
  const ids = [...new Set(images.map(i => asset(i.url)).filter((id): id is string => !!id))];
  let removed = 0;
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const response = z.object({ resources: z.array(z.object({ public_id: z.string() })), next_cursor: z.never().optional() })
      .parse(await cloud.api.resources_by_ids(batch, { resource_type: "image", type: "upload", max_results: 100 }));
    const found = new Set(response.resources.map(r => r.public_id));
    const missing = images.filter(row => {
      const id = asset(row.url);
      return id && batch.includes(id) && !found.has(id);
    });
    if (missing.length) removed += await prisma.$transaction(async tx => {
      const deleted = await tx.productImage.deleteMany({ where: { productId, OR: missing } });
      const next = await tx.productImage.findFirst({ where: { productId }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] });
      if (next && !next.isPrimary) await tx.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
      return deleted.count;
    });
  }
  return { removed };
}
