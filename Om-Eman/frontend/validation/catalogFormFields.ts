import { z } from "zod";

export const CATALOG_NAME_MAX = 200;
export const CATALOG_SLUG_MAX = 200;
export const CATALOG_DESCRIPTION_MAX = 4000;
export const CATALOG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const catalogNameSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(CATALOG_NAME_MAX, "dashboard.validation.tooLong");

export const catalogNullableTextSchema = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "dashboard.validation.required")
    .max(max, "dashboard.validation.tooLong")
    .nullable();

export const catalogSlugSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(CATALOG_SLUG_MAX, "dashboard.validation.tooLong")
  .regex(CATALOG_SLUG_PATTERN, "dashboard.validation.slugFormat");
