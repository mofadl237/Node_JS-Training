import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { normalizeDecimalInput as decimal } from "@/lib/normalizeDigits";
import { units } from "@/lib/packageMargin";
import { bundleTotal } from "@/lib/bundleTotal";
import { uploadCatalogFile } from "@/lib/uploadCatalogFile";
import { buildSchema, type TPart } from "@/validation/catalogBuild";
import { useSaveBuildMutation } from "@/store/catalogBuildApi";

export function useCatalogBuild(bundle: boolean, bundleId: string | undefined, rows: TPart[], secondRows: TPart[] | null) {
  const t = useTranslations("builder");
  const router = useRouter();
  const [save] = useSaveBuildMutation();
  const [busy, setBusy] = useState(false);
  const scope = useRef("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const sellingPrice = decimal(text("sale"));
    const serialize = (items: TPart[]) => items.map(row => ({ id: row.id, quantity: decimal(row.quantity),
      ...(row.missingCost ? { missingCost: decimal(row.missingCost) } : {}) }));
    const parts = serialize(rows);
    const second = secondRows ? { sellingPrice: decimal(data.getAll("sale")[1]), parts: serialize(secondRows) } : undefined;
    const extras = data.getAll("size").slice(1).map((size, i) => ({
      sizeValue: decimal(size), sizeUnit: data.getAll("unit")[i + 1], sellingPrice: decimal(data.getAll("sale")[i + 1]),
      compareAtPrice: decimal(data.getAll("list")[i + 1]) || undefined, costPrice: decimal(data.getAll("cost")[i + 1]) || undefined,
    }));
    const input = buildSchema.safeParse(bundleId ? { mode: "edit", bundleId, parts, sellingPrice, second } : {
      nameAr: text("nameAr"), nameEn: text("nameEn"), primarySubcategoryId: text("sub"),
      descriptionAr: text("descriptionAr"), descriptionEn: text("descriptionEn"),
      slug: text("slug") || undefined, publish: data.has("publish"), images: [], sellingPrice,
      ...(bundle ? { mode: "bundle", parts, second } : { mode: "product", extras, sku: text("sku") || undefined, sizeValue: decimal(text("size")), sizeUnit: text("unit"),
        costPrice: decimal(text("cost")) || undefined, compareAtPrice: decimal(text("list")) || undefined }),
    });
    if (!input.success) { toast.error(t("invalid")); return; }
    if (input.data.mode === "product") {
      const seen = new Set<string>();
      for (const pack of [input.data, ...(input.data.extras ?? [])]) {
        const key = `${pack.sizeUnit}:${units(pack.sizeValue)}`;
        if (seen.has(key)) { toast.error(t("duplicateSize")); return; }
        seen.add(key);
        const cost = units(pack.costPrice);
        const list = units(pack.compareAtPrice);
        const sale = units(pack.sellingPrice);
        if (sale !== null && cost !== null && sale < cost) { toast.error(t("low")); return; }
        if (sale !== null && list !== null && sale >= list) { toast.error(t("invalidList")); return; }
      }
    } else if (secondRows && second) {
      const cost = units(bundleTotal(secondRows, "cost"));
      const sale = units(second.sellingPrice);
      if (sale !== null && cost !== null && sale < cost) { toast.error(t("low")); return; }
    }
    setBusy(true);
    try {
      if (input.data.mode !== "edit") {
        const files = data.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
        if (files.length > 10) throw new Error();
        scope.current ||= crypto.randomUUID();
        for (const file of files) {
          const result = await uploadCatalogFile(file, scope.current);
          if (!result.ok) throw new Error();
          if (!input.data.images.includes(result.secureUrl)) input.data.images.push(result.secureUrl);
        }
      }
      const result = await save(buildSchema.parse(input.data));
      if ("error" in result) {
        const code = result.error && "code" in result.error ? result.error.code : "";
        if (code === "DUPLICATE_SIZE") { toast.error(t("duplicateSize")); return; }
        toast.error(t(code === "BELOW_COST" ? "low" : code === "MISSING_COST" ? "missing" : code === "COMPONENT_CHANGED" ? "changed" : "failed"));
        return;
      }
      toast.success(t("saved"));
      if (!bundleId) router.replace("/dashboard/products");
      router.refresh();
    } catch { toast.error(t("upload")); } finally { setBusy(false); }
  }
  return { busy, submit };
}
