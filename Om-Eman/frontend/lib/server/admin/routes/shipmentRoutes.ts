import { adminShipmentIdSchema } from "@/validation/adminOrderCommon";
import {
  adminCodSettlementBodySchema,
  adminShipmentCreateBodySchema,
  adminShipmentStatusBodySchema,
  shipmentCostSchema,
} from "@/validation/adminShipmentActions";
import type { IAdminProxyRoute } from "../routeTypes";
import { parseEmptyQuery } from "../routeTypes";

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
    method: "POST", segments: ["shipments", ":id", "actual-cost"], parseQuery: parseEmptyQuery,
    parseBody: (body) => shipmentCostSchema.safeParse(body).data ?? null, idSchema: adminShipmentIdSchema,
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
