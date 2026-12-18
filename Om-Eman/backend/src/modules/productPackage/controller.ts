import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../shared/response.js";
import { ProductPackageService } from "./service.js";
import type { IListProductPackageQuery } from "./types.js";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";

const visiblePackage = (req: IAuthRequest, row: Awaited<ReturnType<ProductPackageService["getById"]>>) =>
  req.employee?.role === "OWNER" || req.employee?.role === "ADMIN" ? row : { ...row, costPrice: null };

export class ProductPackageController {
  private readonly service: ProductPackageService;

  constructor() {
    this.service = new ProductPackageService();
  }

  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.create(req.body);
      return ApiResponse.created(res, "ProductPackage created successfully", result);
    } catch (error) {
      next(error);
    }
  };

  list = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.list(
        req.query as unknown as IListProductPackageQuery,
      );
      return ApiResponse.paginated(
        res,
        "ProductPackage records fetched successfully",
        result.items.map((row) => visiblePackage(req, row)),
        result.meta,
      );
    } catch (error) {
      next(error);
    }
  };

  getById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      const result = await this.service.getById(id);
      return ApiResponse.ok(res, "ProductPackage fetched successfully", visiblePackage(req, result));
    } catch (error) {
      next(error);
    }
  };

  update = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      const result = await this.service.update(id, req.body);
      return ApiResponse.ok(res, "ProductPackage updated successfully", result);
    } catch (error) {
      next(error);
    }
  };

  remove = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      await this.service.remove(id);
      return ApiResponse.ok(res, "ProductPackage deleted successfully");
    } catch (error) {
      next(error);
    }
  };
}
