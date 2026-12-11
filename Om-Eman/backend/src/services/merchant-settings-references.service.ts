import { ValidationError } from "../shared/errors.js";
import type { TManagedSettingKey } from "../shared/managed-settings.js";
import type { ITransactionClient } from "./document-number.service.js";

export const SETTING_REFERENCE_NOT_FOUND = "SETTING_REFERENCE_NOT_FOUND";

type TSelectorSource = Record<string, unknown>;

interface IReferenceSets {
  products: Set<string>;
  packages: Set<string>;
  categories: Set<string>;
  subcategories: Set<string>;
}

function addAll(target: Set<string>, value: unknown): void {
  if (!Array.isArray(value)) return;
  for (const entry of value) {
    if (typeof entry === "string") target.add(entry);
  }
}

function collectFrom(source: unknown, sets: IReferenceSets): void {
  if (typeof source !== "object" || source === null) return;
  const record = source as TSelectorSource;
  addAll(sets.products, record["productIds"]);
  addAll(sets.products, record["excludeProductIds"]);
  addAll(sets.packages, record["productPackageIds"]);
  addAll(sets.packages, record["excludeProductPackageIds"]);
  addAll(sets.categories, record["categoryIds"]);
  addAll(sets.categories, record["excludeCategoryIds"]);
  addAll(sets.subcategories, record["subcategoryIds"]);
  addAll(sets.subcategories, record["excludeSubcategoryIds"]);
}

export function collectSelectorReferences(
  key: TManagedSettingKey,
  value: Record<string, unknown>,
): IReferenceSets {
  const sets: IReferenceSets = {
    products: new Set(),
    packages: new Set(),
    categories: new Set(),
    subcategories: new Set(),
  };
  if (key === "ONLINE_PAYMENT_INCENTIVES") {
    collectFrom(value["product"], sets);
    collectFrom(value["shipping"], sets);
  } else if (key === "PRODUCT_FREE_SHIPPING") {
    collectFrom(value, sets);
  }
  return sets;
}

async function missingIds(
  ids: Set<string>,
  find: (ids: string[]) => Promise<Array<{ id: string }>>,
): Promise<string[]> {
  if (ids.size === 0) return [];
  const found = new Set((await find([...ids])).map((row) => row.id));
  return [...ids].filter((id) => !found.has(id));
}

// A selector that points at nothing would publish a benefit the checkout can
// never apply (silent no-op), so every referenced id must exist before save.
export async function assertSelectorReferencesExist(
  tx: ITransactionClient,
  key: TManagedSettingKey,
  value: Record<string, unknown>,
): Promise<void> {
  const refs = collectSelectorReferences(key, value);
  const [products, packages, categories, subcategories] = await Promise.all([
    missingIds(refs.products, (ids) =>
      tx.product.findMany({ where: { id: { in: ids } }, select: { id: true } }),
    ),
    missingIds(refs.packages, (ids) =>
      tx.productPackage.findMany({
        where: { id: { in: ids } },
        select: { id: true },
      }),
    ),
    missingIds(refs.categories, (ids) =>
      tx.category.findMany({ where: { id: { in: ids } }, select: { id: true } }),
    ),
    missingIds(refs.subcategories, (ids) =>
      tx.subcategory.findMany({
        where: { id: { in: ids } },
        select: { id: true },
      }),
    ),
  ]);

  const missing = { products, packages, categories, subcategories };
  const errors = Object.entries(missing)
    .filter(([, ids]) => ids.length > 0)
    .map(([kind, ids]) => ({
      field: `value.${kind}`,
      message: `${kind} not found: ${ids.join(", ")}`,
    }));
  if (errors.length > 0) {
    throw new ValidationError(
      "One or more selected ids do not exist",
      SETTING_REFERENCE_NOT_FOUND,
      { errors, missing },
    );
  }
}
