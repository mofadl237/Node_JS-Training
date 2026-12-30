import type { NextFunction, Request, Response } from "express";
import type { IAuthRequest } from "../../middlewares/auth.middleware.js";
import { ApiResponse } from "../../shared/response.js";
import { ProductImageService } from "./service.js";
import type { IListProductImageQuery } from "./types.js";

export class ProductImageController {
  private readonly service: ProductImageService;

  constructor() {
    this.service = new ProductImageService();
  }

  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.create(req.body);
      return ApiResponse.created(res, "ProductImage created successfully", result);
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
        req.query as unknown as IListProductImageQuery,
      );
      return ApiResponse.paginated(
        res,
        "ProductImage records fetched successfully",
        result.items,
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
      return ApiResponse.ok(res, "ProductImage fetched successfully", result);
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
      return ApiResponse.ok(res, "ProductImage updated successfully", result);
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
      return ApiResponse.ok(res, "ProductImage deleted successfully", null);
    } catch (error) {
      next(error);
    }
  };

  setPrimary = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const rawId = req.params["id"];
      const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
      const result = await this.service.setPrimary(id, req.employee!.id);
      return ApiResponse.ok(
        res,
        "ProductImage primary status updated successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  reorder = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<Response | void> => {
    try {
      const result = await this.service.reorder(
        req.body.imageIdA,
        req.body.imageIdB,
        req.employee!.id,
      );
      return ApiResponse.ok(res, "ProductImage order updated successfully", result);
    } catch (error) {
      next(error);
    }
  };
}
