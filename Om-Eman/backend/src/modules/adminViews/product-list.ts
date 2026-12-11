import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import {
  resolvePagination,
  toPaginatedResult,
} from "../../shared/pagination.js";
import type { IListProductQuery } from "../product/validation.js";
import { adminProductListItemSchema } from "./schemas/product.js";

function buildWhere(query: IListProductQuery): Prisma.ProductWhereInput {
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
  return where;
}

function decimalString(value: Prisma.Decimal | null): string | null {
  return value === null ? null : value.toString();
}

export async function listAdminProducts(query: IListProductQuery) {
  const where = buildWhere(query);
  const pagination = resolvePagination(query.page, query.limit);
  const sortBy = query.sortBy ?? "createdAt";
  const sortOrder = query.sortOrder ?? "desc";

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      select: {
        id: true,
        nameAr: true,
        nameEn: true,
        slug: true,
        productType: true,
        status: true,
        brand: true,
        isFeatured: true,
        primarySubcategory: {
          select: { id: true, nameAr: true, nameEn: true },
        },
        images: {
          select: { id: true, url: true, altAr: true, altEn: true },
          orderBy: [
            { isPrimary: "desc" },
            { sortOrder: "asc" },
            { createdAt: "asc" },
          ],
          take: 1,
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      } as Prisma.ProductOrderByWithRelationInput,
      skip: pagination.skip,
      take: pagination.take,
    }),
    prisma.product.count({ where }),
  ]);

  const ids = items.map((item) => item.id);
  const stats =
    ids.length === 0
      ? []
      : await prisma.productPackage.groupBy({
          by: ["productId"],
          where: { productId: { in: ids } },
          _min: { sellingPrice: true },
          _count: { _all: true },
        });
  const statsByProduct = new Map(stats.map((stat) => [stat.productId, stat]));

  const mapped = items.map((item) => {
    const stat = statsByProduct.get(item.id);
    const primaryImage = item.images[0] ?? null;
    return {
      id: item.id,
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      slug: item.slug,
      productType: item.productType,
      status: item.status,
      brand: item.brand,
      isFeatured: item.isFeatured,
      primaryImage:
        primaryImage === null
          ? null
          : {
              id: primaryImage.id,
              url: primaryImage.url,
              altAr: primaryImage.altAr,
              altEn: primaryImage.altEn,
            },
      minPackagePrice: decimalString(stat?._min.sellingPrice ?? null),
      packageCount: stat?._count._all ?? 0,
      subcategory: item.primarySubcategory,
    };
  });

  return toPaginatedResult(
    adminProductListItemSchema.array().parse(mapped),
    total,
    pagination.page,
    pagination.limit,
  );
}
