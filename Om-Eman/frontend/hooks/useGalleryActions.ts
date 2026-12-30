import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { requestAdmin } from "@/lib/adminClientFetch";
import { imageSyncResult } from "@/validation/adminProductImage";
import { useDeleteProductImageMutation } from "@/store/dashboardImageEndpoints";

export function useGalleryActions(productId: string, enabled: boolean, ids: string[]) {
  const t = useTranslations("gallery");
  const router = useRouter();
  const [remove] = useDeleteProductImageMutation();
  const [selection, select] = useState<string[]>([]);
  const [working, setWorking] = useState(false);
  const running = useRef(false);
  const selected = ids.filter(id => selection.includes(id));
  const visibleIds = ids.join(",");
  const sync = useCallback(async (manual = false) => {
    if (!enabled || running.current) return;
    running.current = true;
    setWorking(true);
    try {
      const result = await requestAdmin({ url: "/api/admin/product-images/sync", method: "POST", body: { productId }, schema: imageSyncResult });
      if ("error" in result) { toast.error(t("syncFailed")); return; }
      const { removed, remainingIds } = result.data.data;
      const remaining = new Set(remainingIds);
      if (removed || (remainingIds && visibleIds.split(",").some(id => !remaining.has(id)))) router.refresh();
      if (manual) toast.success(t("synced", { count: result.data.data.removed }));
    } finally { running.current = false; setWorking(false); }
  }, [enabled, productId, router, t, visibleIds]);
  useEffect(() => {
    if (!enabled) return;
    const focus = () => void sync();
    const timer = window.setTimeout(focus, 250);
    window.addEventListener("focus", focus);
    return () => { window.clearTimeout(timer); window.removeEventListener("focus", focus); };
  }, [enabled, sync]);
  async function removeSelected() {
    if (running.current || !selected.length || !window.confirm(t("confirm", { count: selected.length }))) return;
    running.current = true;
    setWorking(true);
    const failed: string[] = [];
    try {
      for (const id of selected) if ("error" in await remove({ id })) failed.push(id);
      select(failed);
      if (failed.length) toast.error(t("failed", { count: failed.length }));
      else toast.success(t("deleted"));
    } finally { running.current = false; setWorking(false); router.refresh(); }
  }
  return { working, selected, select, sync, removeSelected };
}
