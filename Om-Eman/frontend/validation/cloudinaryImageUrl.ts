import { z } from "zod";

const CLOUDINARY_URL_MAX = 500;
const CLOUDINARY_UPLOAD_PATTERN =
  /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/image\/upload\/\S+$/;

export const cloudinaryImageUrlSchema = z
  .string()
  .trim()
  .min(1, "dashboard.validation.required")
  .max(CLOUDINARY_URL_MAX, "dashboard.validation.tooLong")
  .regex(CLOUDINARY_UPLOAD_PATTERN, "dashboard.validation.imageUrlFormat");

export const nullableCloudinaryImageUrlSchema = cloudinaryImageUrlSchema.nullable();

export const isCloudinaryImageUrl = (value: string): boolean =>
  cloudinaryImageUrlSchema.safeParse(value).success;
