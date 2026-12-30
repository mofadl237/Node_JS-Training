import type { RequestHandler } from "express";
import { ApiResponse } from "../../../shared/response.js";
import { listParts } from "./options.js";
import { saveBuild } from "./service.js";
import type { IBuild, IPartsQuery } from "./validation.js";

export const parts: RequestHandler = async (req, res) => {
  const rows = await listParts(req.query as IPartsQuery, req.employee?.role === "OWNER");
  ApiResponse.ok(res, "Package options", rows);
};

export const build: RequestHandler<object, unknown, IBuild> = async (req, res) => {
  const product = await saveBuild(req.body, req.employee!);
  ApiResponse.ok(res, "Product saved", product);
};
