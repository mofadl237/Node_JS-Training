import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../shared/response.js";
import { getStoreLocations } from "./service.js";
import { prisma } from "../../config/prisma.js";

export class LocationsController {
  list = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const payload = await getStoreLocations(prisma);
      return ApiResponse.ok(res, "Locations fetched successfully", payload);
    } catch (error) {
      next(error);
    }
  };
}
