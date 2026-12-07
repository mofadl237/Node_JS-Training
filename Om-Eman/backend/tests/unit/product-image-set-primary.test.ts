import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("RU5 ProductImage set-primary generation", () => {
  it("keeps the set-primary route and auth wiring in generated files", () => {
    const router = read("src/modules/productImage/router.ts");
    const controller = read("src/modules/productImage/controller.ts");
    const generator = read("scripts/generate-modules.ts");

    expect(router).toMatch(
      /router\.post\(\s*"\/:id\/set-primary",\s*authenticate,\s*authorize\(EEmployeeRole\.OWNER,\s*EEmployeeRole\.ADMIN\)/s,
    );
    expect(router).toContain("controller.setPrimary");
    expect(router).toMatch(
      /router\.post\(\s*"\/reorder",\s*authenticate,\s*authorize\(EEmployeeRole\.OWNER,\s*EEmployeeRole\.ADMIN\)/s,
    );
    expect(router).toContain("controller.reorder");
    expect(controller).toContain("IAuthRequest");
    expect(controller).toContain("req.employee!.id");
    expect(controller).toContain("reorder = async");
    expect(generator).toContain('"/:id/set-primary"');
    expect(generator).toContain("PRODUCT_IMAGE_SET_PRIMARY");
  });
});
