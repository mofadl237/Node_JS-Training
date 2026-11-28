import { memo } from "react";
import { Badge, type IBadgeProps } from "@/components/ui/Badge";
import type { TProductStatus, TProductType } from "@/interface";

type TBadgeVariant = NonNullable<IBadgeProps["variant"]>;

const STATUS_VARIANTS: Record<TProductStatus, TBadgeVariant> = {
  DRAFT: "neutral",
  ACTIVE: "accent",
  INACTIVE: "soldOut",
  ARCHIVED: "outline",
};

const TYPE_VARIANTS: Record<TProductType, TBadgeVariant> = {
  FINISHED: "neutral",
  PREDEFINED_BUNDLE: "bundle",
};

type TProps =
  | { kind: "status"; value: TProductStatus; label: string }
  | { kind: "type"; value: TProductType; label: string };

const ProductStatusBadge = (props: TProps) => {
  const variant =
    props.kind === "status" ? STATUS_VARIANTS[props.value] : TYPE_VARIANTS[props.value];
  return <Badge variant={variant}>{props.label}</Badge>;
};

export default memo(ProductStatusBadge);
