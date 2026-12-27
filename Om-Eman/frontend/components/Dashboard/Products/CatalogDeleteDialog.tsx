"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import Dialog from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { useRouter } from "@/i18n/navigation";
import { isApiError } from "@/lib/apiError";
import { useDeleteCatalogItemMutation } from "@/store/dashboardDeleteEndpoints";

interface IProps {
  id: string;
  name: string;
  kind: "product" | "package";
}

const CatalogDeleteDialog = ({ id, kind, name }: IProps) => {
  const t = useTranslations("dashboard.permanentDelete");
  const router = useRouter();
  const [remove, { error, isLoading, reset }] = useDeleteCatalogItemMutation();
  const label = t("title", { name });
  const failure = () => {
    if (!isApiError(error)) return t("error");
    switch (error.code) {
      case "CATALOG_HAS_STOCK": return t("stock");
      case "CATALOG_BUNDLE_PACKAGE": return t("wholeBundle");
      case "CATALOG_IN_BUNDLE": return t("component", { name: error.message });
      case "CATALOG_IN_SETTINGS": return t("setting");
      case "CATALOG_IN_PROMOTION": return t("promotion");
      default: return t("error");
    }
  };

  const confirm = async () => {
    if (isLoading) return false;
    const result = await remove({ kind, id });
    if (result.error) return false;
    toast.success(t("success", { name }));
    router.refresh();
    return true;
  };

  return (
    <Dialog title={label} body={t(kind)} confirmLabel={t("confirm")} cancelLabel={t("cancel")}
      isBusy={isLoading} onOpen={reset} onConfirm={confirm} error={error ? failure() : null}
      trigger={(props) => (
        <Button {...props} variant="ghost" size="sm" title={label} aria-label={label}
          className="min-h-11 px-3 text-danger hover:bg-danger/10">
          <Trash2 aria-hidden className="size-4" /><span className="hidden lg:inline">{t("confirm")}</span>
        </Button>
      )} />
  );
};

export default CatalogDeleteDialog;
