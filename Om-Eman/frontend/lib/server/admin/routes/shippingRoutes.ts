import { adminShippingCarrierPayloadSchema, adminShippingTariffPayloadSchema } from "@/validation/adminShippingTariffForm";
import { adminShippingCarrierQuerySchema } from "@/validation/adminShippingCarrier";
import { adminShippingTariffIdSchema, adminShippingTariffQuerySchema } from "@/validation/adminShippingTariff";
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

export const shippingRoutes: readonly IAdminProxyRoute[] = [
  { method: "GET", segments: ["shipping-carriers"], parseQuery: parseCarrierQuery },
  { method: "POST", segments: ["shipping-carriers"], parseQuery: parseEmptyQuery, parseBody: parseCarrierBody },
  { method: "GET", segments: ["shipping-tariffs"], parseQuery: parseTariffQuery },
  { method: "POST", segments: ["shipping-tariffs"], parseQuery: parseEmptyQuery, parseBody: parseTariffBody },
  { method: "PATCH", segments: ["shipping-tariffs", ":id"], parseQuery: parseEmptyQuery, parseBody: parseTariffBody, idSchema: adminShippingTariffIdSchema },
  { method: "DELETE", segments: ["shipping-tariffs", ":id"], parseQuery: parseEmptyQuery, idSchema: adminShippingTariffIdSchema },
];
