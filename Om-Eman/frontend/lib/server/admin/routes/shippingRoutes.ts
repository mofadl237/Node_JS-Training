import { adminShippingCarrierPayloadSchema, adminShippingTariffPayloadSchema } from "@/validation/adminShippingTariffForm";
import { adminShippingCarrierQuerySchema } from "@/validation/adminShippingCarrier";
import { adminShippingTariffIdSchema, adminShippingTariffQuerySchema } from "@/validation/adminShippingTariff";
import {
  adminShippingBasePayloadSchema,
  adminShippingOverridePayloadSchema,
  adminShippingPricingLocationIdSchema,
} from "@/validation/adminShippingPricing";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parseCarrierQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminShippingCarrierQuerySchema.safeParse(
    Object.fromEntries(params.entries()),
  );
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseTariffQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminShippingTariffQuerySchema.safeParse(
    Object.fromEntries(params.entries()),
  );
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseCarrierBody = (body: unknown): unknown | null => {
  const parsed = adminShippingCarrierPayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseTariffBody = (body: unknown): unknown | null => {
  const parsed = adminShippingTariffPayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parsePricingBaseBody = (body: unknown): unknown | null => {
  const parsed = adminShippingBasePayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parsePricingOverrideBody = (body: unknown): unknown | null => {
  const parsed = adminShippingOverridePayloadSchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const shippingRoutes: readonly IAdminProxyRoute[] = [
  { method: "GET", segments: ["shipping-pricing"], parseQuery: parseEmptyQuery },
  { method: "PUT", segments: ["shipping-pricing", "base"], parseQuery: parseEmptyQuery, parseBody: parsePricingBaseBody },
  {
    method: "PUT",
    segments: ["shipping-pricing", "overrides", ":locationId"],
    parseQuery: parseEmptyQuery,
    parseBody: parsePricingOverrideBody,
    idSchema: adminShippingPricingLocationIdSchema,
  },
  { method: "GET", segments: ["shipping-carriers"], parseQuery: parseCarrierQuery },
  { method: "POST", segments: ["shipping-carriers"], parseQuery: parseEmptyQuery, parseBody: parseCarrierBody },
  { method: "GET", segments: ["shipping-tariffs"], parseQuery: parseTariffQuery },
  { method: "POST", segments: ["shipping-tariffs"], parseQuery: parseEmptyQuery, parseBody: parseTariffBody },
  { method: "PATCH", segments: ["shipping-tariffs", ":id"], parseQuery: parseEmptyQuery, parseBody: parseTariffBody, idSchema: adminShippingTariffIdSchema },
  { method: "DELETE", segments: ["shipping-tariffs", ":id"], parseQuery: parseEmptyQuery, idSchema: adminShippingTariffIdSchema },
];
