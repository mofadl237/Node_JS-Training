import { Prisma } from "@prisma/client";
import { destroyUnused } from "./cloud.js";
import { prisma } from "../../config/prisma.js";
import { ConflictError, NotFoundError } from "../../shared/errors.js";
import { resolvePagination, toPaginatedResult } from "../../shared/pagination.js";
import type {
  ICreateProductImageInput,
  IProductImageResponse,
  IListProductImageQuery,
  IUpdateProductImageInput,
} from "./types.js";

const selectProductImage = {
  id: true,
  productId: true,
  url: true,
  altAr: true,
  altEn: true,
  sortOrder: true,
  isPrimary: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class ProductImageService {
  private isRetryablePrimaryConflict(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2002" || error.code === "P2034")
    );
  }

  async setPrimary(
    id: string,
    actorEmployeeId: string,
  ): Promise<IProductImageResponse> {
    const maxAttempts = 3;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        return await prisma.$transaction(
          async (tx) => {
            const target = await tx.productImage.findUnique({
              where: { id },
              select: selectProductImage,
            });
            if (!target) {
              throw new NotFoundError(
                "ProductImage not found",
                "PRODUCTIMAGE_NOT_FOUND",
              );
            }

            if (target.isPrimary) {
              return target as unknown as IProductImageResponse;
            }

            const currentPrimary = await tx.productImage.findFirst({
              where: { productId: target.productId, isPrimary: true },
              select: { id: true },
            });

            if (currentPrimary) {
              await tx.productImage.update({
                where: { id: currentPrimary.id },
                data: { isPrimary: false },
                select: { id: true },
              });
            }

            const updated = await tx.productImage.update({
              where: { id },
              data: { isPrimary: true },
              select: selectProductImage,
            });

            await tx.auditLog.create({
              data: {
                actorEmployeeId,
                action: "PRODUCT_IMAGE_SET_PRIMARY",
                module: "productImage",
                entityType: "ProductImage",
                entityId: target.id,
                result: "SUCCESS",
                oldValues: {
                  productId: target.productId,
                  primaryImageId: currentPrimary?.id ?? null,
                },
                newValues: {
                  productId: target.productId,
                  primaryImageId: target.id,
                },
              },
            });

            return updated as unknown as IProductImageResponse;
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        );
      } catch (error) {
        if (!this.isRetryablePrimaryConflict(error)) {
          throw error;
        }
        if (attempt === maxAttempts - 1) {
          throw new ConflictError(
            "Product image primary change conflicted with another request",
            "PRODUCT_IMAGE_PRIMARY_CONFLICT",
          );
        }
      }
    }

    throw new ConflictError(
      "Product image primary change conflicted with another request",
      "PRODUCT_IMAGE_PRIMARY_CONFLICT",
    );
  }

  private isRetryableReorderConflict(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2002" || error.code === "P2034")
    );
  }

  async reorder(
    imageIdA: string,
    imageIdB: string,
    actorEmployeeId: string,
  ): Promise<IProductImageResponse[]> {
    if (imageIdA === imageIdB) {
      throw new ConflictError("Image ids must be different", "PRODUCT_IMAGE_REORDER_INVALID");
    }
    const maxAttempts = 3;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        return await prisma.$transaction(async (tx) => {
          const images = await tx.productImage.findMany({
            where: { id: { in: [imageIdA, imageIdB] } },
            select: selectProductImage,
          });
          if (images.length !== 2) {
            throw new NotFoundError("ProductImage not found", "PRODUCTIMAGE_NOT_FOUND");
          }
          const a = images.find((img) => img.id === imageIdA);
          const b = images.find((img) => img.id === imageIdB);
          if (!a || !b) {
            throw new NotFoundError("ProductImage not found", "PRODUCTIMAGE_NOT_FOUND");
          }
          if (a.productId !== b.productId) {
            throw new ConflictError(
              "Images must belong to the same product",
              "PRODUCT_IMAGE_REORDER_PRODUCT_MISMATCH",
            );
          }
          if (a.sortOrder === b.sortOrder) {
            const siblings = await tx.productImage.findMany({
              where: { productId: a.productId },
              select: { id: true },
              orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }],
            });
            const order = siblings.map((sibling) => sibling.id);
            const indexA = order.indexOf(a.id);
            const indexB = order.indexOf(b.id);
            const idAtA = order[indexA];
            const idAtB = order[indexB];
            if (indexA < 0 || indexB < 0 || idAtA === undefined || idAtB === undefined) {
              throw new NotFoundError("ProductImage not found", "PRODUCTIMAGE_NOT_FOUND");
            }
            order[indexA] = idAtB;
            order[indexB] = idAtA;
            const nextOrder = new Map(order.map((id, index) => [id, index]));
            const tempBase = -(order.length + 1);
            for (const sibling of siblings) {
              await tx.productImage.update({
                where: { id: sibling.id },
                data: { sortOrder: tempBase - (nextOrder.get(sibling.id) ?? 0) },
                select: { id: true },
              });
            }
            for (const sibling of siblings) {
              await tx.productImage.update({
                where: { id: sibling.id },
                data: { sortOrder: nextOrder.get(sibling.id) ?? 0 },
                select: { id: true },
              });
            }
            await tx.auditLog.create({
              data: {
                actorEmployeeId,
                action: "PRODUCT_IMAGE_REORDER",
                module: "productImage",
                entityType: "ProductImage",
                entityId: a.productId,
                result: "SUCCESS",
                oldValues: { imageIdA: a.id, sortOrderA: a.sortOrder, imageIdB: b.id, sortOrderB: b.sortOrder, renumbered: true },
                newValues: { imageIdA: a.id, sortOrderA: nextOrder.get(a.id) ?? 0, imageIdB: b.id, sortOrderB: nextOrder.get(b.id) ?? 0, renumbered: true },
              },
            });
            const updatedA = await tx.productImage.findUniqueOrThrow({ where: { id: a.id }, select: selectProductImage });
            const updatedB = await tx.productImage.findUniqueOrThrow({ where: { id: b.id }, select: selectProductImage });
            return [updatedA, updatedB] as unknown as IProductImageResponse[];
          }
          const temp = Math.min(a.sortOrder, b.sortOrder) - 1;
          await tx.productImage.update({ where: { id: a.id }, data: { sortOrder: temp }, select: { id: true } });
          await tx.productImage.update({ where: { id: b.id }, data: { sortOrder: a.sortOrder }, select: { id: true } });
          const updatedA = await tx.productImage.update({
            where: { id: a.id },
            data: { sortOrder: b.sortOrder },
            select: selectProductImage,
          });
          await tx.auditLog.create({
            data: {
              actorEmployeeId,
              action: "PRODUCT_IMAGE_REORDER",
              module: "productImage",
              entityType: "ProductImage",
              entityId: a.productId,
              result: "SUCCESS",
              oldValues: { imageIdA: a.id, sortOrderA: a.sortOrder, imageIdB: b.id, sortOrderB: b.sortOrder },
              newValues: { imageIdA: a.id, sortOrderA: b.sortOrder, imageIdB: b.id, sortOrderB: a.sortOrder },
            },
          });
          const updatedB = await tx.productImage.findUniqueOrThrow({ where: { id: b.id }, select: selectProductImage });
          return [updatedA, updatedB] as unknown as IProductImageResponse[];
        });
      } catch (error) {
        if (!this.isRetryableReorderConflict(error)) throw error;
        if (attempt === maxAttempts - 1) {
          throw new ConflictError("Product image reorder conflicted with another request", "PRODUCT_IMAGE_REORDER_CONFLICT");
        }
      }
    }
    throw new ConflictError("Product image reorder conflicted with another request", "PRODUCT_IMAGE_REORDER_CONFLICT");
  }

  async create(dto: ICreateProductImageInput): Promise<IProductImageResponse> {
    const created = await prisma.$transaction(async tx => {
      const productId = dto.productId;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${productId}))`;
      const rows = await tx.productImage.findMany({ where: { productId }, select: selectProductImage });
      const duplicate = rows.find(row => row.url === dto.url);
      if (duplicate) return duplicate;
      const sortOrder = rows.some(row => row.sortOrder === dto.sortOrder)
        ? Math.max(...rows.map(row => row.sortOrder)) + 1 : dto.sortOrder ?? 0;
      return tx.productImage.create({ data: { ...dto, sortOrder,
        isPrimary: !rows.length || (!!dto.isPrimary && !rows.some(row => row.isPrimary)),
      } as Prisma.ProductImageUncheckedCreateInput, select: selectProductImage });
    });
    return created as unknown as IProductImageResponse;
  }

  async list(query: IListProductImageQuery = {} as IListProductImageQuery) {
    const where: Prisma.ProductImageWhereInput = {};
    if (query.productId) {
      where.productId = query.productId;
    }
    if (query.q) {
      where.OR = [
        { id: { contains: query.q, mode: "insensitive" } },
        { productId: { contains: query.q, mode: "insensitive" } },
        { url: { contains: query.q, mode: "insensitive" } },
        { altAr: { contains: query.q, mode: "insensitive" } },
        { altEn: { contains: query.q, mode: "insensitive" } },
      ];
    }

    const pagination = resolvePagination(query.page, query.limit);
    const sortBy = query.sortBy ?? "createdAt";
    const sortOrder = query.sortOrder ?? "desc";

    const [items, total] = await prisma.$transaction([
      prisma.productImage.findMany({
        where,
        select: selectProductImage,
        orderBy: { [sortBy]: sortOrder } as Prisma.ProductImageOrderByWithRelationInput,
        skip: pagination.skip,
        take: pagination.take,
      }),
      prisma.productImage.count({ where }),
    ]);

    return toPaginatedResult(
      items as unknown as IProductImageResponse[],
      total,
      pagination.page,
      pagination.limit,
    );
  }

  async getById(id: string): Promise<IProductImageResponse> {
    const item = await prisma.productImage.findUnique({
      where: { id },
      select: selectProductImage,
    });

    if (!item) {
      throw new NotFoundError("ProductImage not found", "PRODUCTIMAGE_NOT_FOUND");
    }

    return item as unknown as IProductImageResponse;
  }

  async update(id: string, dto: IUpdateProductImageInput): Promise<IProductImageResponse> {
    const updated = await prisma.productImage.update({
      where: { id },
      data: dto as Prisma.ProductImageUncheckedUpdateInput,
      select: selectProductImage,
    });
    return updated as unknown as IProductImageResponse;
  }

  async remove(id: string): Promise<void> {
    const row = await prisma.productImage.findUnique({ where: { id } });
    if (!row) return;
    await destroyUnused(row.url, id);
    await prisma.$transaction(async tx => {
      await tx.productImage.deleteMany({ where: { id, url: row.url } });
      if (!row.isPrimary) return;
      const next = await tx.productImage.findFirst({ where: { productId: row.productId }, orderBy: { sortOrder: "asc" } });
      if (next) await tx.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
    });
  }
}
