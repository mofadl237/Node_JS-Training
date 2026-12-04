import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { errorHandler } from "../../src/middlewares/error.middleware.js";
import {
  mapPrismaError,
  type IPrismaErrorMappingContext,
} from "../../src/shared/errors/prisma-error.mapper.js";

function knownError(
  code: string,
  meta?: Record<string, unknown>,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError("Prisma request failed", {
    code,
    clientVersion: "test",
    ...(meta === undefined ? {} : { meta }),
  });
}

function driverAdapterError(originalCode: string): Error {
  return Object.assign(new Error("Database query failed"), {
    name: "DriverAdapterError",
    cause: {
      kind: "postgres",
      originalCode,
      code: originalCode,
      message: "Database constraint violation",
    },
  });
}

function expectMapped(
  error: unknown,
  context?: IPrismaErrorMappingContext,
): void {
  const mapped =
    context === undefined ? mapPrismaError(error) : mapPrismaError(error, context);

  expect(mapped).not.toBeNull();
  expect(mapped).toMatchObject({
    statusCode: 400,
    code: "CHECK_VIOLATION",
  });
}

describe("mapPrismaError", () => {
  it("keeps P2003 as FOREIGN_KEY_ERROR for non-delete operations", () => {
    const error = knownError("P2003", { field_name: "categoryId" });
    const mapped = mapPrismaError(error);

    expect(mapped).toMatchObject({
      statusCode: 400,
      code: "FOREIGN_KEY_ERROR",
      message: "Invalid reference for field: categoryId",
    });
  });

  it("maps P2003 on DELETE to REFERENCED_BY_OTHER_RECORDS", () => {
    const error = knownError("P2003", { field_name: "categoryId" });
    const mapped = mapPrismaError(error, { isDelete: true });

    expect(mapped).toMatchObject({
      statusCode: 409,
      code: "REFERENCED_BY_OTHER_RECORDS",
      message: "Record is referenced by other records",
    });
  });

  it("maps a raw P2010 CHECK violation to CHECK_VIOLATION", () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      "Raw query failed. Code: `23514`. Message: check constraint violated",
      { code: "P2010", clientVersion: "test" },
    );

    expectMapped(error);
  });

  it("maps a driver-adapter CHECK violation to CHECK_VIOLATION", () => {
    expectMapped(driverAdapterError("23514"));
  });

  it("maps a nested driver-adapter CHECK violation inside P2010 meta", () => {
    const error = knownError("P2010", {
      driverAdapterError: driverAdapterError("23514"),
    });

    expectMapped(error);
  });

  it("does not map unrelated driver-adapter errors", () => {
    expect(mapPrismaError(driverAdapterError("23503"))).toBeNull();
  });

  it("passes DELETE context from the error middleware", () => {
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const req = { method: "DELETE", path: "/api/categories/c1" } as Request;
    const res = { status } as unknown as Response;

    errorHandler(knownError("P2003"), req, res, vi.fn());

    expect(status).toHaveBeenCalledWith(409);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: "Record is referenced by other records",
      code: "REFERENCED_BY_OTHER_RECORDS",
    });
  });
});
