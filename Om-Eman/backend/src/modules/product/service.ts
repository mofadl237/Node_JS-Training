import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { deleteCatalogItem } from "../../services/catalog-delete.service.js";
import { NotFoundError, ValidationError } from "../../shared/errors.js";
import { resolvePagination, toPaginatedResult } from "../../shared/pagination.js";
import { deriveProductSearchFields } from "../../utils/product-search-fields.js";
import type {
  ICreateProductInput,
  IProductResponse,
  IListProductQuery,
  IUpdateProductInput,
} from "./types.js";

const selectProduct = {
  id: true,
  primarySubcategoryId: true,
  primarySubcategory: { select: { categoryId: true } },
  categoryLinks: {
    orderBy: { categoryId: "asc" },
    select: { categoryId: true },
  },
  nameAr: true,
  nameEn: true,
  slug: true,
  descriptionAr: true,
  descriptionEn: true,
  productType: true,
  status: true,
  brand: true,
  searchNameArNormalized: true,
  searchNameEnNormalized: true,
  searchKeywords: true,
  searchText: true,
  isFeatured: true,
  publishedAt: true,
  archivedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

type ISelectedProduct = Prisma.ProductGetPayload<{ select: typeof selectProduct }>;

function toProductResponse(product: ISelectedProduct): IProductResponse {
  const { primarySubcategory, categoryLinks, ...fields } = product;
  const categoryIds = new Set([primarySubcategory.categoryId]);
  for (const link of categoryLinks) categoryIds.add(link.categoryId);
  return { ...fields, categoryIds: [...categoryIds] };
}

async function getPrimaryCategoryId(
  tx: Prisma.TransactionClient,
  primarySubcategoryId: string,
): Promise<string> {
  const primarySubcategory = await tx.subcategory.findUnique({
    where: { id: primarySubcategoryId },
    select: { categoryId: true },
  });
  if (!primarySubcategory) {
    throw new ValidationError(
      "Primary subcategory does not exist",
      "PRODUCT_SUBCATEGORY_NOT_FOUND",
    );
  }
  return primarySubcategory.categoryId;
}

async function validateCategoryIds(
  tx: Prisma.TransactionClient,
  requestedCategoryIds: readonly string[],
): Promise<string[]> {
  const categoryIds = [...new Set(requestedCategoryIds)];
  if (categoryIds.length === 0) {
    throw new ValidationError(
      "At least one product category is required",
      "PRODUCT_CATEGORY_REQUIRED",
    );
  }
  const count = await tx.category.count({
    where: { id: { in: categoryIds } },
  });
  if (count !== categoryIds.length) {
    throw new ValidationError(
      "One or more categories do not exist",
      "PRODUCT_CATEGORY_NOT_FOUND",
    );
  }
  return categoryIds;
}

function assertPrimaryCategorySelected(
  categoryIds: readonly string[],
  primaryCategoryId: string,
): void {
  if (!categoryIds.includes(primaryCategoryId)) {
    throw new ValidationError(
      "The primary subcategory's category must be selected",
      "PRODUCT_PRIMARY_CATEGORY_REQUIRED",
    );
  }
}

export function buildCreateData(
  dto: Omit<ICreateProductInput, "categoryIds">,
  categoryIds: readonly string[],
): Prisma.ProductCreateInput {
  return {
    primarySubcategory: { connect: { id: dto.primarySubcategoryId } },
    nameAr: dto.nameAr,
    slug: dto.slug,
    ...(dto.nameEn !== undefined ? { nameEn: dto.nameEn } : {}),
    ...(dto.descriptionAr !== undefined
      ? { descriptionAr: dto.descriptionAr }
      : {}),
    ...(dto.descriptionEn !== undefined
      ? { descriptionEn: dto.descriptionEn }
      : {}),
    ...(dto.productType !== undefined ? { productType: dto.productType } : {}),
    ...(dto.status !== undefined ? { status: dto.status } : {}),
    ...(dto.brand !== undefined ? { brand: dto.brand } : {}),
    ...(dto.searchKeywords !== undefined
      ? { searchKeywords: dto.searchKeywords }
      : {}),
    ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
    ...(dto.publishedAt !== undefined ? { publishedAt: dto.publishedAt } : {}),
    ...(dto.archivedAt !== undefined ? { archivedAt: dto.archivedAt } : {}),
    ...deriveProductSearchFields(dto),
    categoryLinks: {
      createMany: { data: categoryIds.map((categoryId) => ({ categoryId })) },
    },
  };
}

export class ProductService {
  async create(dto: ICreateProductInput): Promise<IProductResponse> {
    const { categoryIds: requestedCategoryIds, ...productData } = dto;
    return prisma.$transaction(async (tx) => {
      const primaryCategoryId = await getPrimaryCategoryId(
        tx,
        productData.primarySubcategoryId,
      );
      const categoryIds = await validateCategoryIds(
        tx,
        requestedCategoryIds ?? [primaryCategoryId],
      );
      assertPrimaryCategorySelected(categoryIds, primaryCategoryId);
      const created = await tx.product.create({
        data: buildCreateData(productData, categoryIds),
        select: selectProduct,
      });
      return toProductResponse(created);
    });
  }

  async list(query: IListProductQuery = {} as IListProductQuery) {
    const where: Prisma.ProductWhereInput = {};
    if (query.status) {
      where.status = query.status;
    }
    if (query.productType) {
      where.productType = query.productType;
    }
    if (query.primarySubcategoryId) {
      where.primarySubcategoryId = query.primarySubcategoryId;
    }
    if (query.isFeatured !== undefined) {
      where.isFeatured = query.isFeatured;
    }
    if (query.q) {
      where.OR = [
        { id: { contains: query.q, mode: "insensitive" } },
        { primarySubcategoryId: { contains: query.q, mode: "insensitive" } },
        { nameAr: { contains: query.q, mode: "insensitive" } },
        { nameEn: { contains: query.q, mode: "insensitive" } },
        { slug: { contains: query.q, mode: "insensitive" } },
        { descriptionAr: { contains: query.q, mode: "insensitive" } },
        { descriptionEn: { contains: query.q, mode: "insensitive" } },
        { brand: { contains: query.q, mode: "insensitive" } },
        { searchNameArNormalized: { contains: query.q, mode: "insensitive" } },
        { searchNameEnNormalized: { contains: query.q, mode: "insensitive" } },
        { searchKeywords: { contains: query.q, mode: "insensitive" } },
        { searchText: { contains: query.q, mode: "insensitive" } },
      ];
    }

    const pagination = resolvePagination(query.page, query.limit);
    const sortBy = query.sortBy ?? "createdAt";
    const sortOrder = query.sortOrder ?? "desc";

    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        select: selectProduct,
        orderBy: { [sortBy]: sortOrder } as Prisma.ProductOrderByWithRelationInput,
        skip: pagination.skip,
        take: pagination.take,
      }),
      prisma.product.count({ where }),
    ]);

    return toPaginatedResult(
      items.map(toProductResponse),
      total,
      pagination.page,
      pagination.limit,
    );
  }

  async getById(id: string): Promise<IProductResponse> {
    const item = await prisma.product.findUnique({
      where: { id },
      select: selectProduct,
    });

    if (!item) {
      throw new NotFoundError("Product not found", "PRODUCT_NOT_FOUND");
    }

    return toProductResponse(item);
  }

  async update(id: string, dto: IUpdateProductInput): Promise<IProductResponse> {
    const { categoryIds: requestedCategoryIds, ...productData } = dto;
    return prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({
        where: { id },
        select: {
          productType: true,
          primarySubcategory: { select: { categoryId: true } },
          nameAr: true,
          nameEn: true,
          brand: true,
          searchKeywords: true,
          categoryLinks: { select: { categoryId: true } },
        },
      });
      if (!existing) {
        throw new NotFoundError("Product not found", "PRODUCT_NOT_FOUND");
      }

      if (dto.productType && dto.productType !== existing.productType) {
        throw new ValidationError("Product type cannot be changed", "PRODUCT_TYPE_LOCKED");
      }
      let categoryIds: string[] | undefined;
      if (requestedCategoryIds !== undefined || productData.primarySubcategoryId !== undefined) {
        const oldPrimary = existing.primarySubcategory.categoryId;
        const primaryCategoryId = productData.primarySubcategoryId === undefined
          ? oldPrimary
          : await getPrimaryCategoryId(tx, productData.primarySubcategoryId);
        categoryIds = await validateCategoryIds(
          tx,
          requestedCategoryIds ?? [
            primaryCategoryId,
            ...existing.categoryLinks.map((link) => link.categoryId).filter((id) => id !== oldPrimary),
          ],
        );
        assertPrimaryCategorySelected(categoryIds, primaryCategoryId);
      }
      const updated = await tx.product.update({
        where: { id },
        data: {
          ...(productData.primarySubcategoryId !== undefined
            ? {
                primarySubcategory: {
                  connect: { id: productData.primarySubcategoryId },
                },
              }
            : {}),
          ...(productData.nameAr !== undefined
            ? { nameAr: productData.nameAr }
            : {}),
          ...(productData.nameEn !== undefined
            ? { nameEn: productData.nameEn }
            : {}),
          ...(productData.slug !== undefined
            ? { slug: productData.slug }
            : {}),
          ...(productData.descriptionAr !== undefined
            ? { descriptionAr: productData.descriptionAr }
            : {}),
          ...(productData.descriptionEn !== undefined
            ? { descriptionEn: productData.descriptionEn }
            : {}),
          ...(productData.productType !== undefined
            ? { productType: productData.productType }
            : {}),
          ...(productData.status !== undefined
            ? { status: productData.status }
            : {}),
          ...(productData.brand !== undefined
            ? { brand: productData.brand }
            : {}),
          ...(productData.searchKeywords !== undefined
            ? { searchKeywords: productData.searchKeywords }
            : {}),
          ...(productData.isFeatured !== undefined
            ? { isFeatured: productData.isFeatured }
            : {}),
          ...(productData.publishedAt !== undefined
            ? { publishedAt: productData.publishedAt }
            : {}),
          ...(productData.archivedAt !== undefined
            ? { archivedAt: productData.archivedAt }
            : {}),
          ...(Object.keys(productData).length > 0
            ? deriveProductSearchFields({ ...existing, ...productData })
            : {}),
          ...(categoryIds
            ? {
                categoryLinks: {
                  deleteMany: { categoryId: { notIn: categoryIds } },
                  createMany: {
                    data: categoryIds.map((categoryId) => ({ categoryId })),
                    skipDuplicates: true,
                  },
                },
              }
            : {}),
        },
        select: selectProduct,
      });
      return toProductResponse(updated);
    });
  }

  async remove(id: string, employeeId: string): Promise<void> {
    await deleteCatalogItem("Product", id, employeeId);
  }
}
