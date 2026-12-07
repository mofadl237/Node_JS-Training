import { describe, expect, it } from "vitest";
import { resolveAdminProxyTarget } from "@/lib/server/admin/resolveTarget";

const ID = "cmwjlh1c8001b8cuy58gaezic";
const CLOUDINARY_URL = "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg";

const resolve = (method: string, segments: string[], query = "", body?: unknown) =>
  resolveAdminProxyTarget(method, segments, new URLSearchParams(query), body);

const targetUrl = (path: string) => new URL(path, "http://localhost");

describe("G3 admin proxy registry", () => {
  it("resolves catalog lists with defaults and filters", () => {
    const categories = resolve("GET", ["categories"]);
    const subcategories = resolve("GET", ["subcategories"], `categoryId=${ID}`);

    expect(categories.ok).toBe(true);
    expect(subcategories.ok).toBe(true);
    if (categories.ok) {
      const url = targetUrl(categories.target.path);
      expect(url.pathname).toBe("/categories");
      expect(url.searchParams.get("page")).toBe("1");
      expect(url.searchParams.get("limit")).toBe("20");
      expect(url.searchParams.get("sortBy")).toBe("sortOrder");
      expect(url.searchParams.get("sortOrder")).toBe("asc");
    }
    if (subcategories.ok) {
      const url = targetUrl(subcategories.target.path);
      expect(url.pathname).toBe("/subcategories");
      expect(url.searchParams.get("categoryId")).toBe(ID);
    }
  });

  it("resolves image list, set-primary, and DELETE", () => {
    const list = resolve("GET", ["product-images"], `productId=${ID}`);
    const primary = resolve("POST", ["product-images", ID, "set-primary"]);
    const deleted = resolve("DELETE", ["product-images", ID]);

    expect(list.ok).toBe(true);
    expect(primary).toMatchObject({
      ok: true,
      target: { method: "POST", path: `/product-images/${ID}/set-primary` },
    });
    expect(deleted).toMatchObject({
      ok: true,
      target: { method: "DELETE", path: `/product-images/${ID}` },
    });
    if (list.ok) {
      const url = targetUrl(list.target.path);
      expect(url.searchParams.get("productId")).toBe(ID);
      expect(url.searchParams.get("limit")).toBe("100");
      expect(url.searchParams.get("sortBy")).toBe("sortOrder");
    }
  });

  it("allows only product/category upload signing", () => {
    expect(resolve("POST", ["uploads", "sign"], "", { kind: "product" })).toMatchObject({
      ok: true,
      target: { method: "POST", path: "/uploads/sign" },
    });
    expect(resolve("POST", ["uploads", "sign"], "", { kind: "banner" })).toMatchObject({
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
    });
  });

  it("rejects DELETE on every resource except product images", () => {
    expect(resolve("DELETE", ["categories", ID])).toMatchObject({
      ok: false,
      status: 404,
      code: "ROUTE_NOT_ALLOWED",
    });
    expect(resolve("DELETE", ["subcategories", ID])).toMatchObject({
      ok: false,
      status: 404,
      code: "ROUTE_NOT_ALLOWED",
    });
    expect(resolve("DELETE", ["products", ID])).toMatchObject({
      ok: false,
      status: 404,
      code: "ROUTE_NOT_ALLOWED",
    });
    expect(resolve("DELETE", ["product-packages", ID])).toMatchObject({
      ok: false,
      status: 404,
      code: "ROUTE_NOT_ALLOWED",
    });
  });

  it("rejects invalid image payloads", () => {
    expect(
      resolve("POST", ["product-images"], "", {
        productId: ID,
        url: "https://example.com/image.jpg",
      }),
    ).toMatchObject({ ok: false, status: 400, code: "VALIDATION_ERROR" });

    expect(
      resolve("PATCH", ["product-images", ID], "", {
        productId: ID,
        url: CLOUDINARY_URL,
      }),
    ).toMatchObject({ ok: false, status: 400, code: "VALIDATION_ERROR" });
  });

  it("rejects invalid catalog payloads and by-id reads", () => {
    expect(
      resolve("POST", ["categories"], "", {
        nameAr: "عطور",
        slug: "عطور",
      }),
    ).toMatchObject({ ok: false, status: 400, code: "VALIDATION_ERROR" });

    expect(resolve("GET", ["categories", ID])).toMatchObject({
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
    });
  });

  it("resolves valid image and category writes", () => {
    const image = resolve("POST", ["product-images"], "", {
      productId: ID,
      url: CLOUDINARY_URL,
      altAr: null,
      sortOrder: 0,
      isPrimary: true,
    });
    const category = resolve("POST", ["categories"], "", {
      nameAr: "عطور",
      slug: "perfumes",
      descriptionAr: null,
      imageUrl: CLOUDINARY_URL,
    });

    expect(image).toMatchObject({
      ok: true,
      target: { method: "POST", path: "/product-images" },
    });
    expect(category).toMatchObject({
      ok: true,
      target: { method: "POST", path: "/categories" },
    });
  });
});
