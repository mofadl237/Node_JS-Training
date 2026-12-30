import type { Response } from "express";
import type { IAuthRequest } from "../../../middlewares/auth.middleware.js";
import { ApiResponse } from "../../../shared/response.js";
import { listParts } from "./options.js";
import { saveBuild } from "./service.js";
import type { IBuild, IPartsQuery } from "./validation.js";

export const parts = async (req: IAuthRequest, res: Response) => {
  const rows = await listParts(req.query as IPartsQuery, req.employee?.role === "OWNER");
  ApiResponse.ok(res, "Package options", rows);
};

export const build = async (req: Omit<IAuthRequest, "body"> & { body: IBuild }, res: Response) => {
  const product = await saveBuild(req.body, req.employee!);
  ApiResponse.ok(res, "Product saved", product);
};
