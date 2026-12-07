import { describe, expect, it } from "vitest";
import {
  adminCategoryCreateSchema,
  adminCategoryUpdateSchema,
} from "@/validation/adminCategoryForm";
import {
  adminSubcategoryCreateSchema,
  adminSubcategoryUpdateSchema,
} from "@/validation/adminSubcategoryForm";

const ID = "cmwjlh1c8001b8cuy58gaezic";
const CLOUDINARY_URL = "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg";

describe("admin catalog forms", () => {
  it("accepts valid category payloads with nullable text", () => {
    expect(
      adminCategoryCreateSchema.safeParse({
        nameAr: "عطور",
        nameEn: null,
        slug: "perfumes",
        descriptionAr: null,
        descriptionEn: null,
        imageUrl: CLOUDINARY_URL,
      }).success,
    ).toBe(true);
  });

  it("rejects empty strings and non-Cloudinary image URLs", () => {
    expect(
      adminCategoryCreateSchema.safeParse({
        nameAr: "عطور",
        slug: "perfumes",
        descriptionAr: "",
      }).success,
    ).toBe(false);
    expect(
      adminCategoryCreateSchema.safeParse({
        nameAr: "عطور",
        slug: "perfumes",
        imageUrl: "https://example.com/image.jpg",
      }).success,
    ).toBe(false);
  });

  it("rejects Arabic slugs and unknown fields", () => {
    expect(
      adminCategoryCreateSchema.safeParse({ nameAr: "عطور", slug: "عطور" }).success,
    ).toBe(false);
    expect(
      adminCategoryCreateSchema.safeParse({
        nameAr: "عطور",
        slug: "perfumes",
        extra: true,
      }).success,
    ).toBe(false);
  });

  it("allows partial category updates but not invalid slugs", () => {
    expect(adminCategoryUpdateSchema.safeParse({ isActive: false }).success).toBe(true);
    expect(adminCategoryUpdateSchema.safeParse({ slug: "perfumes" }).success).toBe(true);
    expect(adminCategoryUpdateSchema.safeParse({ slug: "عطور" }).success).toBe(false);
  });

  it("validates subcategory categoryId and slug", () => {
    expect(
      adminSubcategoryCreateSchema.safeParse({
        categoryId: ID,
        nameAr: "عطور",
        slug: "perfumes",
      }).success,
    ).toBe(true);
    expect(
      adminSubcategoryCreateSchema.safeParse({
        categoryId: "short",
        nameAr: "عطور",
        slug: "perfumes",
      }).success,
    ).toBe(false);
    expect(
      adminSubcategoryUpdateSchema.safeParse({ categoryId: ID, slug: "perfumes" }).success,
    ).toBe(true);
  });
});
