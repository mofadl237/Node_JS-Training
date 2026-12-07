"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import type { IAdminCategory, IAdminSubcategory } from "@/interface";
import { useRouter } from "@/i18n/navigation";
import { resolveAdminErrorKey } from "@/lib/adminError";
import type { TLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";
import { useUpdateCategoryMutation, useUpdateSubcategoryMutation } from "@/store/dashboardCatalogEndpoints";
import CategoryDialog from "../Model/Category/CategoryDialog";
import SubcategoryDialog from "../Model/Category/SubcategoryDialog";

interface IProps { locale: TLocale; canEdit: boolean; categories: IAdminCategory[]; subcategories: IAdminSubcategory[]; }

const nameOf = (locale: TLocale, ar: string, en: string | null) => (locale === "ar" ? ar : en ?? ar);

const CategoriesContent = ({ locale, canEdit, categories, subcategories }: IProps) => {
  const t = useTranslations();
  const router = useRouter();
  const [catOpen, setCatOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<IAdminCategory | null>(null);
  const [editingSub, setEditingSub] = useState<IAdminSubcategory | null>(null);
  const [parentForSub, setParentForSub] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [updateCategory] = useUpdateCategoryMutation();
  const [updateSubcategory] = useUpdateSubcategoryMutation();

  const byCategory = useMemo(() => {
    const map = new Map<string, IAdminSubcategory[]>();
    for (const s of subcategories) { const list = map.get(s.categoryId) ?? []; list.push(s); map.set(s.categoryId, list); }
    return map;
  }, [subcategories]);

  const toggleCategory = async (cat: IAdminCategory) => {
    if (!window.confirm(t(cat.isActive ? "dashboard.categories.disableCategoryConfirm" : "dashboard.categories.enableCategoryConfirm"))) return;
    setBusyId(cat.id);
    const res = await updateCategory({ id: cat.id, body: { isActive: !cat.isActive } });
    setBusyId(null);
    if ("error" in res) { toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected"))); return; }
    toast.success(t("dashboard.categories.saved")); router.refresh();
  };
  const toggleSub = async (sub: IAdminSubcategory) => {
    if (!window.confirm(t(sub.isActive ? "dashboard.categories.disableSubConfirm" : "dashboard.categories.enableSubConfirm"))) return;
    setBusyId(sub.id);
    const res = await updateSubcategory({ id: sub.id, body: { isActive: !sub.isActive } });
    setBusyId(null);
    if ("error" in res) { toast.error(t(resolveAdminErrorKey(res.error, "dashboard.products.errorUnexpected"))); return; }
    toast.success(t("dashboard.categories.saved")); router.refresh();
  };
  const move = async (kind: "cat" | "sub", list: (IAdminCategory | IAdminSubcategory)[], id: string, dir: -1 | 1) => {
    const idx = list.findIndex((x) => x.id === id); const other = list[idx + dir]; const cur = list[idx];
    if (!cur || !other) return;
    setBusyId(id);
    const a = kind === "cat" ? await updateCategory({ id: cur.id, body: { sortOrder: other.sortOrder } }) : await updateSubcategory({ id: cur.id, body: { sortOrder: other.sortOrder } });
    if ("error" in a) { setBusyId(null); toast.error(t(resolveAdminErrorKey(a.error, "dashboard.products.errorUnexpected"))); return; }
    const b = kind === "cat" ? await updateCategory({ id: other.id, body: { sortOrder: cur.sortOrder } }) : await updateSubcategory({ id: other.id, body: { sortOrder: cur.sortOrder } });
    setBusyId(null);
    if ("error" in b) { toast.error(t(resolveAdminErrorKey(b.error, "dashboard.products.errorUnexpected"))); router.refresh(); return; }
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display text-3xl text-ink">{t("dashboard.categories.title")}</h1>
          <p className="text-ink-soft">{t("dashboard.categories.subtitle")}</p>
        </div>
        {canEdit ? <Button onClick={() => { setEditingCat(null); setCatOpen(true); }}>{t("dashboard.categories.addCategory")}</Button> : <p className="text-sm text-ink-soft">{t("dashboard.categories.readOnly")}</p>}
      </div>

      {categories.length === 0 ? <EmptyState title={t("dashboard.categories.emptyTitle")} body={t("dashboard.categories.emptyBody")} /> : (
        <div className="space-y-4">
          {categories.map((cat, index) => {
            const subs = byCategory.get(cat.id) ?? [];
            const isOpen = openIds[cat.id] ?? true;
            const panelId = `cat-subs-${cat.id}`;
            return (
              <section key={cat.id} className="rounded-md border border-ink/10 bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-ink">{nameOf(locale, cat.nameAr, cat.nameEn)}</h2>
                      <span className={cat.isActive ? "rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success" : "rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger"}>{t(cat.isActive ? "dashboard.categories.active" : "dashboard.categories.inactive")}</span>
                      <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpenIds((p) => ({ ...p, [cat.id]: !(p[cat.id] ?? true) }))} className="inline-flex min-h-11 items-center gap-1 rounded-sm px-2 text-xs text-ink-soft hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                        <span>{t("dashboard.categories.subCount", { count: subs.length })}</span>
                        <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-200 ease-out motion-reduce:transition-none", isOpen && "rotate-180")} />
                      </button>
                    </div>
                    <p className="text-xs text-ink-soft" dir="ltr">{cat.slug}</p>
                    <p className="text-xs text-ink-soft">{t("dashboard.categories.sortOrder")}: <span dir="ltr">{cat.sortOrder}</span></p>
                  </div>
                  {canEdit ? <div className="flex flex-wrap gap-2">
                    <Button variant="soft" size="sm" className="min-h-11" disabled={busyId===cat.id || index===0} onClick={() => void move("cat", categories, cat.id, -1)}>{t("dashboard.categories.moveUp")}</Button>
                    <Button variant="soft" size="sm" className="min-h-11" disabled={busyId===cat.id || index===categories.length-1} onClick={() => void move("cat", categories, cat.id, 1)}>{t("dashboard.categories.moveDown")}</Button>
                    <Button variant="soft" size="sm" className="min-h-11" disabled={busyId===cat.id} onClick={() => { setEditingCat(cat); setCatOpen(true); }}>{t("dashboard.categories.edit")}</Button>
                    <Button variant="ghost" size="sm" className="min-h-11" disabled={busyId===cat.id} onClick={() => void toggleCategory(cat)}>{t(cat.isActive ? "dashboard.categories.disable" : "dashboard.categories.enable")}</Button>
                    <Button size="sm" className="min-h-11" onClick={() => { setEditingSub(null); setParentForSub(cat.id); setSubOpen(true); }}>{t("dashboard.categories.addSubcategory")}</Button>
                  </div> : null}
                </div>
                <div id={panelId} className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")} aria-hidden={!isOpen}>
                  <div className="overflow-hidden">
                    <div className="mt-4 space-y-2">
                      {subs.length === 0 ? <p className="text-sm text-ink-soft">{t("dashboard.categories.noSubcategories")}</p> : subs.map((sub, sIndex) => (
                        <div key={sub.id} className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-ink/10 bg-paper p-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-ink">{nameOf(locale, sub.nameAr, sub.nameEn)}</p>
                              <span className={sub.isActive ? "rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success" : "rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger"}>{t(sub.isActive ? "dashboard.categories.active" : "dashboard.categories.inactive")}</span>
                            </div>
                            <p className="text-xs text-ink-soft" dir="ltr">{sub.slug}</p>
                          </div>
                          {canEdit ? <div className="flex flex-wrap gap-2">
                            <Button variant="ghost" size="sm" className="min-h-11" disabled={busyId===sub.id || sIndex===0} onClick={() => void move("sub", subs, sub.id, -1)}>{t("dashboard.categories.moveUp")}</Button>
                            <Button variant="ghost" size="sm" className="min-h-11" disabled={busyId===sub.id || sIndex===subs.length-1} onClick={() => void move("sub", subs, sub.id, 1)}>{t("dashboard.categories.moveDown")}</Button>
                            <Button variant="soft" size="sm" className="min-h-11" disabled={busyId===sub.id} onClick={() => { setEditingSub(sub); setParentForSub(sub.categoryId); setSubOpen(true); }}>{t("dashboard.categories.edit")}</Button>
                            <Button variant="ghost" size="sm" className="min-h-11" disabled={busyId===sub.id} onClick={() => void toggleSub(sub)}>{t(sub.isActive ? "dashboard.categories.disable" : "dashboard.categories.enable")}</Button>
                          </div> : null}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {catOpen ? <CategoryDialog locale={locale} category={editingCat} onClose={() => setCatOpen(false)} /> : null}
      {subOpen ? <SubcategoryDialog locale={locale} categories={categories} subcategory={editingSub} defaultCategoryId={parentForSub} onClose={() => setSubOpen(false)} /> : null}
    </div>
  );
};

export default CategoriesContent;
