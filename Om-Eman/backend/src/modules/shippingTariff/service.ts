import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { ConflictError, NotFoundError, ValidationError } from "../../shared/errors.js";
import { resolvePagination, toPaginatedResult } from "../../shared/pagination.js";
import {
  refineShippingTariffValues,
  updateShippingTariffBaseSchema,
} from "./validation.js";
import type {
  ICreateShippingTariffInput,
  IShippingTariffResponse,
  IListShippingTariffQuery,
  IUpdateShippingTariffInput,
} from "./types.js";

const selectShippingTariff = {
  id: true,
  carrierId: true,
  governorate: true,
  city: true,
  baseCost: true,
  etaMinDays: true,
  etaMaxDays: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class ShippingTariffService {
  private normalizeTariffValue(value: string | null | undefined): string | null {
    if (value === null || value === undefined) return null;
    const trimmed = value.trim().replace(/\s+/g, " ").toLowerCase();
    return trimmed.length === 0 ? null : trimmed;
  }

  private async assertNoDuplicateTariff(
    dto: {
      carrierId?: string | undefined;
      governorate?: string | undefined;
      city?: string | null | undefined;
    },
    excludeId?: string,
  ): Promise<void> {
    const normalizedGovernorate = this.normalizeTariffValue(dto.governorate);
    const normalizedCity = this.normalizeTariffValue(dto.city);
    if (!dto.carrierId || !normalizedGovernorate) return;

    const candidates = await prisma.shippingTariff.findMany({
      where: {
        carrierId: dto.carrierId,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true, governorate: true, city: true },
    });

    const duplicate = candidates.some((item) => {
      const governorate = this.normalizeTariffValue(item.governorate);
      const city = this.normalizeTariffValue(item.city);
      return governorate === normalizedGovernorate && city === normalizedCity;
    });

    // NOTE: this is a service-level precheck; concurrent requests can still race
    // without a DB uniqueness guarantee. Do not claim atomic uniqueness here.
    if (duplicate) {
      throw new ConflictError(
        "Shipping tariff already exists for carrier/governorate/city",
        "SHIPPING_TARIFF_DUPLICATE",
      );
    }
  }

  async create(dto: ICreateShippingTariffInput): Promise<IShippingTariffResponse> {
    await this.assertNoDuplicateTariff(dto);
    const created = await prisma.shippingTariff.create({
      data: dto as Prisma.ShippingTariffUncheckedCreateInput,
      select: selectShippingTariff,
    });
    return created as unknown as IShippingTariffResponse;
  }

  async list(query: IListShippingTariffQuery = {} as IListShippingTariffQuery) {
    const where: Prisma.ShippingTariffWhereInput = {};
    if (query.carrierId) {
      where.carrierId = query.carrierId;
    }
    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }
    if (query.q) {
      where.OR = [
        { id: { contains: query.q, mode: "insensitive" } },
        { carrierId: { contains: query.q, mode: "insensitive" } },
        { governorate: { contains: query.q, mode: "insensitive" } },
        { city: { contains: query.q, mode: "insensitive" } },
      ];
    }

    const pagination = resolvePagination(query.page, query.limit);
    const sortBy = query.sortBy ?? "createdAt";
    const sortOrder = query.sortOrder ?? "desc";

    const [items, total] = await prisma.$transaction([
      prisma.shippingTariff.findMany({
        where,
        select: selectShippingTariff,
        orderBy: { [sortBy]: sortOrder } as Prisma.ShippingTariffOrderByWithRelationInput,
        skip: pagination.skip,
        take: pagination.take,
      }),
      prisma.shippingTariff.count({ where }),
    ]);

    return toPaginatedResult(
      items as unknown as IShippingTariffResponse[],
      total,
      pagination.page,
      pagination.limit,
    );
  }

  async getById(id: string): Promise<IShippingTariffResponse> {
    const item = await prisma.shippingTariff.findUnique({
      where: { id },
      select: selectShippingTariff,
    });

    if (!item) {
      throw new NotFoundError("ShippingTariff not found", "SHIPPINGTARIFF_NOT_FOUND");
    }

    return item as unknown as IShippingTariffResponse;
  }

  async update(id: string, dto: IUpdateShippingTariffInput): Promise<IShippingTariffResponse> {
    const existing = await prisma.shippingTariff.findUnique({
      where: { id },
      select: selectShippingTariff,
    });
    if (!existing) {
      throw new NotFoundError("ShippingTariff not found", "SHIPPINGTARIFF_NOT_FOUND");
    }

    const merged = { ...existing, ...dto } as IUpdateShippingTariffInput;
    const validation = updateShippingTariffBaseSchema.superRefine((value, ctx) => {
      refineShippingTariffValues(merged, ctx);
    }).safeParse(dto);
    if (!validation.success) {
      throw new ValidationError("Validation failed", "VALIDATION_ERROR", validation.error.flatten());
    }

    await this.assertNoDuplicateTariff(merged, id);

    const updated = await prisma.shippingTariff.update({
      where: { id },
      data: dto as Prisma.ShippingTariffUncheckedUpdateInput,
      select: selectShippingTariff,
    });
    return updated as unknown as IShippingTariffResponse;
  }

  async remove(id: string): Promise<void> {
    await prisma.shippingTariff.delete({ where: { id } });
  }
}
