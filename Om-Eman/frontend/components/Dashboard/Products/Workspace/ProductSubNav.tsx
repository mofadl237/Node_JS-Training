import { memo } from "react";
import { Link } from "@/i18n/navigation";
import { SUBNAV_LINK_CLASS } from "./workspaceMotionClass";

export interface IProductSubNavLabels {
  navLabel: string;
  details: string;
  packages: string;
  images: string;
}

export type TProductWorkspaceSection = "details" | "packages" | "images";

interface IProps {
  productId: string;
  active: TProductWorkspaceSection;
  labels: IProductSubNavLabels;
}

const ProductSubNav = ({ productId, active, labels }: IProps) => {
  const productPath = `/dashboard/products/${encodeURIComponent(productId)}`;
  const items = [
    { key: "details" as const, href: `${productPath}/edit`, label: labels.details },
    { key: "packages" as const, href: `${productPath}/packages`, label: labels.packages },
    { key: "images" as const, href: `${productPath}/images`, label: labels.images },
  ];

  return (
    <nav aria-label={labels.navLabel} className="border-b border-ink/10">
      <ul className="flex gap-4 overflow-x-auto">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={active === item.key ? "page" : undefined}
              className={SUBNAV_LINK_CLASS}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default memo(ProductSubNav);
