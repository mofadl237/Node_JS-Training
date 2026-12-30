import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { normalizeDecimalInput as decimal } from "@/lib/normalizeDigits";
import { uploadCatalogFile } from "@/lib/uploadCatalogFile";
import { buildSchema, type TPart } from "@/validation/catalogBuild";
import { useSaveBuildMutation } from "@/store/catalogBuildApi";

export function useCatalogBuild(bundle: boolean, bundleId: string | undefined, rows: TPart[]) {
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
    const parts = rows.map(row => ({ id: row.id, quantity: decimal(row.quantity),
      ...(row.missingCost ? { missingCost: decimal(row.missingCost) } : {}) }));
    const input = buildSchema.safeParse(bundleId ? { mode: "edit", bundleId, parts, sellingPrice } : {
      nameAr: text("nameAr"), nameEn: text("nameEn"), primarySubcategoryId: text("sub"),
      descriptionAr: text("descriptionAr"), descriptionEn: text("descriptionEn"),
      slug: text("slug") || undefined, publish: data.has("publish"), images: [], sellingPrice,
      ...(bundle ? { mode: "bundle", parts } : { mode: "product", sku: text("sku") || undefined, sizeValue: decimal(text("size")), sizeUnit: text("unit"),
        costPrice: decimal(text("cost")) || undefined, compareAtPrice: decimal(text("list")) || undefined }),
    });
    if (!input.success) { toast.error(t("invalid")); return; }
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
