import type { LucideIcon } from "lucide-react";
import { memo } from "react";

interface IProps {
  icon: LucideIcon;
  label: string;
}

const ProductActionContent = ({ icon: Icon, label }: IProps) => (
  <>
    <Icon aria-hidden="true" className="size-4 shrink-0" />
    <span className="hidden whitespace-nowrap lg:inline">{label}</span>
  </>
);

export default memo(ProductActionContent);
