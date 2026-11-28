"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/Button";
import type { IPaginationMeta } from "@/interface";

export interface IPaginationLabels {
  ariaLabel: string;
  previous: string;
  next: string;
  pageLabel: string;
}

interface IProps {
  meta: IPaginationMeta;
  labels: IPaginationLabels;
}

export const Pagination = ({ meta, labels }: IProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (meta.totalPages <= 1) return null;

  const hrefForPage = (page: number): string => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    return `${pathname}?${params.toString()}`;
  };

  const linkClass = buttonVariants({ variant: "soft", size: "sm" });

  return (
    <nav className="flex items-center justify-between gap-4 pt-4" aria-label={labels.ariaLabel}>
      {meta.hasPreviousPage ? (
        <Link href={hrefForPage(meta.page - 1)} className={linkClass}>
          <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
          {labels.previous}
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-ink-soft">{labels.pageLabel}</p>
      {meta.hasNextPage ? (
        <Link href={hrefForPage(meta.page + 1)} className={linkClass}>
          {labels.next}
          <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
};
