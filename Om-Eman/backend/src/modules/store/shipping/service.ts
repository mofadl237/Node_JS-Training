import { prisma } from "../../../config/prisma.js";
import {
  listPricedShippingAreas,
  resolveShippingPrice,
} from "../../../services/shipping-price.service.js";
import type { IShippingArea } from "../../../services/shipping.service.js";

// Public shipping endpoints (B9): the configured delivery areas (for the
// checkout address dropdowns) and a live quote for one governorate/city pair.
// The quote resolves through the exact same rule as checkout, so the price the
// customer sees is always the price checkout applies.

export interface IShippingQuoteResponse {
  cost: string;
  etaMinDays: number | null;
  etaMaxDays: number | null;
}

export const listShippingAreas = async (): Promise<IShippingArea[]> =>
  listPricedShippingAreas(prisma);
export type { IShippingArea };

export class StoreShippingService {
  async quote(
    governorate: string,
    city: string,
    district?: string,
  ): Promise<IShippingQuoteResponse> {
    const price = await resolveShippingPrice(prisma, governorate, city, district);
    return {
      cost: price.baseCost.toString(),
      etaMinDays: price.etaMinDays,
      etaMaxDays: price.etaMaxDays,
    };
  }
}
