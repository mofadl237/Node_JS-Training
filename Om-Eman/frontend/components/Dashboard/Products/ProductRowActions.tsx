import { Pencil } from "lucide-react";
import { memo } from "react";
import { buttonVariants } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { TProductStatus } from "@/interface";
import { cn } from "@/lib/utils";
import ProductActionContent from "./ProductActionContent";
import CatalogDeleteDialog from "./CatalogDeleteDialog";
import {
  PRODUCT_ACTION_GROUP_CLASS,
  PRODUCT_ACTION_SCROLLER_CLASS,
  PRODUCT_ACTION_TRIGGER_CLASS,
} from "./productActionStyles";
import ProductStatusAction from "./ProductStatusAction";
import type { IProductStatusActionLabels } from "./productStatusActionLabels";

interface IProps {
  id: string;
  name: string;
  status: TProductStatus;
  publishedAt?: string | null;
  editLabel: string;
  statusLabels: IProductStatusActionLabels;
}

const ProductRowActions = ({ id, name, status, publishedAt, editLabel, statusLabels }: IProps) => (
  <div className={PRODUCT_ACTION_SCROLLER_CLASS}>
    <div className={PRODUCT_ACTION_GROUP_CLASS}>
      <Link
        href={`/dashboard/products/${id}/edit`}
        aria-label={editLabel}
        title={editLabel}
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), PRODUCT_ACTION_TRIGGER_CLASS)}
      >
        <ProductActionContent icon={Pencil} label={editLabel} />
      </Link>
      <ProductStatusAction id={id} status={status} publishedAt={publishedAt} labels={statusLabels} />
      <CatalogDeleteDialog id={id} kind="product" name={name} />
    </div>
  </div>
);

export default memo(ProductRowActions);
