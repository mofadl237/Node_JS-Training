import { Prisma } from "@prisma/client";
import {
  AppError,
  BadRequestError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../errors.js";

const CHECK_VIOLATION_SQLSTATE = "23514";
const CHECK_VIOLATION_MESSAGE = /check constraint/i;

export interface IPrismaErrorMappingContext {
  readonly isDelete?: boolean;
}

type TUnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is TUnknownRecord {
  return typeof value === "object" && value !== null;
}

function hasSqlState(
  value: unknown,
  sqlState: string,
  depth = 0,
  seen: Set<unknown> = new Set(),
): boolean {
  if (depth > 6 || value === null || value === undefined) {
    return false;
  }

  if (typeof value === "string") {
    return value.includes(sqlState);
  }

  if (!isRecord(value) || seen.has(value)) {
    return false;
  }

  seen.add(value);

  if (
    value["originalCode"] === sqlState ||
    value["sqlState"] === sqlState ||
    value["code"] === sqlState
  ) {
    return true;
  }

  const message = value["message"];
  if (typeof message === "string" && message.includes(sqlState)) {
    return true;
  }

  for (const key of [
    "cause",
    "meta",
    "driverAdapterError",
    "originalError",
    "error",
  ]) {
    if (key in value && hasSqlState(value[key], sqlState, depth + 1, seen)) {
      return true;
    }
  }

  return false;
}

function hasCheckConstraintMessage(
  value: unknown,
  depth = 0,
  seen: Set<unknown> = new Set(),
): boolean {
  if (depth > 6 || !isRecord(value) || seen.has(value)) {
    return false;
  }

  seen.add(value);

  const message = value["message"];
  if (typeof message === "string" && CHECK_VIOLATION_MESSAGE.test(message)) {
    return true;
  }

  const originalMessage = value["originalMessage"];
  if (
    typeof originalMessage === "string" &&
    CHECK_VIOLATION_MESSAGE.test(originalMessage)
  ) {
    return true;
  }

  for (const key of [
    "cause",
    "meta",
    "driverAdapterError",
    "originalError",
    "error",
  ]) {
    if (
      key in value &&
      hasCheckConstraintMessage(value[key], depth + 1, seen)
    ) {
      return true;
    }
  }

  return false;
}

function isDriverAdapterError(value: unknown): boolean {
  return (
    isRecord(value) &&
    value["name"] === "DriverAdapterError" &&
    isRecord(value["cause"])
  );
}

function isCheckViolationError(err: unknown): boolean {
  if (hasSqlState(err, CHECK_VIOLATION_SQLSTATE)) {
    return true;
  }

  if (!isPrismaError(err) && !isDriverAdapterError(err)) {
    return false;
  }

  return hasCheckConstraintMessage(err);
}

/**
 * Translate Prisma known errors into application errors.
 *
 * Services must not depend on Prisma error codes or HTTP statuses. This mapper
 * is the single translation layer used by the central error middleware.
 */
export function mapPrismaError(
  err: unknown,
  context: IPrismaErrorMappingContext = {},
): AppError | null {
  if (isCheckViolationError(err)) {
    return new ValidationError(
      "Database check constraint violation",
      "CHECK_VIOLATION",
    );
  }

  if (!isPrismaError(err)) {
    return null;
  }

  switch (err.code) {
    case "P2002": {
      const target = (err.meta?.target as string[] | undefined)?.join(", ");
      return new ConflictError(
        target
          ? `Duplicate value for: ${target}`
          : "A record with the same unique value already exists",
        "CONFLICT",
      );
    }
    case "P2003": {
      if (context.isDelete) {
        return new ConflictError(
          "Record is referenced by other records",
          "REFERENCED_BY_OTHER_RECORDS",
        );
      }

      const field = err.meta?.field_name as string | undefined;
      return new BadRequestError(
        field
          ? `Invalid reference for field: ${field}`
          : "A referenced related record does not exist",
        "FOREIGN_KEY_ERROR",
      );
    }
    case "P2025":
      return new NotFoundError("The requested record was not found", "NOT_FOUND");
    case "P2014":
      return new BadRequestError("Invalid relation change", "RELATION_VIOLATION");
    case "P2000":
      return new ValidationError(
        "The provided value is too long for the column",
        "VALUE_TOO_LONG",
      );
    case "P2001":
      return new NotFoundError(
        "The record searched for does not exist",
        "RECORD_NOT_FOUND",
      );
    case "P2011": {
      const constraint = err.meta?.constraint as string | undefined;
      return new ValidationError(
        constraint
          ? `Null constraint violation on ${constraint}`
          : "Null constraint violation",
        "NULL_CONSTRAINT",
      );
    }
    case "P2012": {
      const path = err.meta?.path as string | undefined;
      return new ValidationError(
        path ? `Missing required value at ${path}` : "Missing required value",
        "MISSING_REQUIRED_VALUE",
      );
    }
    case "P2016":
      return new BadRequestError(
        "Query interpretation error",
        "QUERY_INTERPRETATION_ERROR",
      );
    case "P2021":
      return new NotFoundError(
        "The table does not exist in the current database",
        "TABLE_NOT_FOUND",
      );
    case "P2022":
      return new NotFoundError(
        "The column does not exist in the current database",
        "COLUMN_NOT_FOUND",
      );
    default:
      return new BadRequestError(
        "Database constraint violation",
        "DB_CONSTRAINT_ERROR",
      );
  }
}

export function isPrismaError(
  err: unknown,
): err is Prisma.PrismaClientKnownRequestError {
  return err instanceof Prisma.PrismaClientKnownRequestError;
}

export function isPrismaValidationError(
  err: unknown,
): err is Prisma.PrismaClientValidationError {
  return err instanceof Prisma.PrismaClientValidationError;
}

export function isPrismaInitializationError(
  err: unknown,
): err is Prisma.PrismaClientInitializationError {
  return err instanceof Prisma.PrismaClientInitializationError;
}

export function isPrismaRustPanicError(
  err: unknown,
): err is Prisma.PrismaClientRustPanicError {
  return err instanceof Prisma.PrismaClientRustPanicError;
}
