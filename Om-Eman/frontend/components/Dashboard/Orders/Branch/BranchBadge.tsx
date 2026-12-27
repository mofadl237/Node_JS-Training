import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import type { IOrderSummary } from "@/interface";

const BranchBadge = ({ branchMode }: Pick<IOrderSummary, "branchMode">) => {
  const t = useTranslations("dashboard.branch");
  if (!branchMode) return null;
  return <Badge className="mt-1 block w-fit" variant="accent">{t(branchMode)}</Badge>;
};

export default BranchBadge;
