import { Prisma } from "@prisma/client";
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

  async create(dto: ICreateProductImageInput): Promise<IProductImageResponse> {
    const created = await prisma.productImage.create({
      data: dto as Prisma.ProductImageUncheckedCreateInput,
      select: selectProductImage,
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
    await prisma.productImage.delete({ where: { id } });
  }
}
