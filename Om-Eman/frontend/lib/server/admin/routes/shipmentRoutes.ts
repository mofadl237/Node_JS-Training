import { adminShipmentIdSchema } from "@/validation/adminOrderCommon";
import { adminShippingCarrierQuerySchema } from "@/validation/adminShippingCarrier";
import {
  adminCodSettlementBodySchema,
  adminShipmentCreateBodySchema,
  adminShipmentStatusBodySchema,
} from "@/validation/adminShipmentActions";
import type { IAdminProxyRoute } from "../routeTypes";
import { buildQuery, parseEmptyQuery } from "../routeTypes";

const parseCarrierListQuery = (params: URLSearchParams): URLSearchParams | null => {
  const parsed = adminShippingCarrierQuerySchema.safeParse(
    Object.fromEntries(params.entries()),
  );
  return parsed.success ? buildQuery(parsed.data) : null;
};

const parseShipmentCreateBody = (body: unknown): unknown | null => {
  const parsed = adminShipmentCreateBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseShipmentStatusBody = (body: unknown): unknown | null => {
  const parsed = adminShipmentStatusBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

const parseCodSettlementBody = (body: unknown): unknown | null => {
  const parsed = adminCodSettlementBodySchema.safeParse(body);
  return parsed.success ? parsed.data : null;
};

export const shipmentRoutes: readonly IAdminProxyRoute[] = [
  {
    method: "GET",
    segments: ["shipping-carriers"],
    parseQuery: parseCarrierListQuery,
  },
  {
    method: "POST",
    segments: ["shipments"],
    parseQuery: parseEmptyQuery,
    parseBody: parseShipmentCreateBody,
  },
  {
    method: "POST",
    segments: ["shipments", ":id", "status"],
    parseQuery: parseEmptyQuery,
    parseBody: parseShipmentStatusBody,
    idSchema: adminShipmentIdSchema,
  },
  {
    method: "POST",
    segments: ["shipments", ":id", "cod-settlement"],
    parseQuery: parseEmptyQuery,
    parseBody: parseCodSettlementBody,
    idSchema: adminShipmentIdSchema,
  },
];
