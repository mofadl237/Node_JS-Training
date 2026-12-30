import { Prisma } from "@prisma/client";
import { assertFloor, priceBundle, refreshDependents } from "../product/builder/pricing.js";
import { prisma } from "../../config/prisma.js";
import { deleteCatalogItem } from "../../services/catalog-delete.service.js";
import { NotFoundError, ValidationError } from "../../shared/errors.js";
import { resolvePagination, toPaginatedResult } from "../../shared/pagination.js";
import {
  refineProductPackageValues,
  updateProductPackageBaseSchema,
} from "./validation.js";
import type {
  ICreateProductPackageInput,
  IProductPackageResponse,
  IListProductPackageQuery,
  IUpdateProductPackageInput,
} from "./types.js";

const selectProductPackage = {
  bundleSlot: true,
  id: true,
  productId: true,
  sku: true,
  barcode: true,
  nameAr: true,
  nameEn: true,
  sizeValue: true,
  sizeUnit: true,
  sellingPrice: true,
  costPrice: true,
  compareAtPrice: true,
  saleEndsAt: true,
  stockStatus: true,
  isActive: true,
  isPublished: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class ProductPackageService {
  async create(dto: ICreateProductPackageInput): Promise<IProductPackageResponse> {
    const created = await prisma.$transaction(async tx => {
      const product = await tx.product.findUniqueOrThrow({ where: { id: dto.productId } });
      const sale = new Prisma.Decimal(dto.sellingPrice);
      const prices = product.productType === "PREDEFINED_BUNDLE" ? await priceBundle(tx, product.id, sale) : {};
      const row = await tx.productPackage.create({
        data: { ...dto, ...prices } as Prisma.ProductPackageUncheckedCreateInput, select: selectProductPackage,
      });
      assertFloor(row.sellingPrice, row.costPrice);
      return row;
    }, { isolationLevel: "Serializable" });
    return created as unknown as IProductPackageResponse;
  }

  async list(query: IListProductPackageQuery = {} as IListProductPackageQuery) {
    const where: Prisma.ProductPackageWhereInput = {};
    if (query.productId) {
      where.productId = query.productId;
    }
    if (query.q) {
      where.OR = [
        { id: { contains: query.q, mode: "insensitive" } },
        { productId: { contains: query.q, mode: "insensitive" } },
        { sku: { contains: query.q, mode: "insensitive" } },
        { barcode: { contains: query.q, mode: "insensitive" } },
        { nameAr: { contains: query.q, mode: "insensitive" } },
        { nameEn: { contains: query.q, mode: "insensitive" } },
      ];
    }

    const pagination = resolvePagination(query.page, query.limit);
    const sortBy = query.sortBy ?? "createdAt";
    const sortOrder = query.sortOrder ?? "desc";

    const [items, total] = await prisma.$transaction([
      prisma.productPackage.findMany({
        where,
        select: selectProductPackage,
        orderBy: { [sortBy]: sortOrder } as Prisma.ProductPackageOrderByWithRelationInput,
        skip: pagination.skip,
        take: pagination.take,
      }),
      prisma.productPackage.count({ where }),
    ]);

    return toPaginatedResult(
      items as unknown as IProductPackageResponse[],
      total,
      pagination.page,
      pagination.limit,
    );
  }

  async getById(id: string): Promise<IProductPackageResponse> {
    const item = await prisma.productPackage.findUnique({
      where: { id },
      select: selectProductPackage,
    });

    if (!item) {
      throw new NotFoundError("ProductPackage not found", "PRODUCTPACKAGE_NOT_FOUND");
    }

    return item as unknown as IProductPackageResponse;
  }

  async update(id: string, dto: IUpdateProductPackageInput): Promise<IProductPackageResponse> {
    return prisma.$transaction(async tx => {
    const existing = await tx.productPackage.findUnique({
      where: { id },
      select: selectProductPackage,
    });
    if (!existing) {
      throw new NotFoundError("ProductPackage not found", "PRODUCTPACKAGE_NOT_FOUND");
    }

    if (dto.productId && dto.productId !== existing.productId) throw new ValidationError("Package cannot move", "VALIDATION_ERROR");
    const product = await tx.product.findUniqueOrThrow({ where: { id: existing.productId } });
    const sale = new Prisma.Decimal(dto.sellingPrice ?? existing.sellingPrice);
    const pricingChanged = !sale.eq(existing.sellingPrice) ||
      (dto.costPrice !== undefined && (dto.costPrice === null ? existing.costPrice !== null : !existing.costPrice?.eq(dto.costPrice))) ||
      (dto.compareAtPrice !== undefined && (dto.compareAtPrice === null ? existing.compareAtPrice !== null : !existing.compareAtPrice?.eq(dto.compareAtPrice)));
    const prices = product.productType === "PREDEFINED_BUNDLE" && pricingChanged
      ? await priceBundle(tx, existing.productId, sale, true, existing.bundleSlot) : {};
    const merged = { ...existing, ...dto, ...prices } as IUpdateProductPackageInput;
    const validation = updateProductPackageBaseSchema.superRefine((value, ctx) => {
      refineProductPackageValues(merged, ctx);
    }).safeParse(dto);
    if (!validation.success) {
      throw new ValidationError("Validation failed", "VALIDATION_ERROR", validation.error.flatten());
    }

    const updated = await tx.productPackage.update({
      where: { id },
      data: { ...dto, ...prices } as Prisma.ProductPackageUncheckedUpdateInput,
      select: selectProductPackage,
    });
    if (existing.costPrice !== null && updated.costPrice === null) throw new ValidationError("Cost required", "MISSING_COST");
    assertFloor(updated.sellingPrice, updated.costPrice);
    if (pricingChanged && product.productType === "FINISHED") await refreshDependents(tx, [id]);
    return updated as unknown as IProductPackageResponse;
    }, { isolationLevel: "Serializable" });
  }

  async remove(id: string, employeeId: string): Promise<void> {
    await deleteCatalogItem("ProductPackage", id, employeeId);
  }
}
