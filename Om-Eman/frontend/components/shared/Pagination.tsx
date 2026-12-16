"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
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
  anchor?: string;
}

const control = "inline-flex size-11 shrink-0 items-center justify-center rounded-full font-semibold tabular-nums transition-all focus-visible:outline-2 focus-visible:outline-primary motion-safe:active:scale-95";
const linkClass = cn(control, "bg-surface text-ink shadow-rest hover:bg-primary/10 hover:text-primary");

export const Pagination = ({ meta, labels, anchor }: IProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (meta.totalPages <= 1) return null;

  const hrefForPage = (page: number): string => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    return `${pathname}?${params.toString()}${anchor ? `#${anchor}` : ""}`;
  };

  const start = Math.max(1, Math.min(meta.page - 1, meta.totalPages - 2));
  const pages = Array.from({ length: Math.min(3, meta.totalPages) }, (_, index) => start + index);
  const end = start + pages.length - 1;

  return (
    <nav className="flex flex-col items-center gap-3 pt-2" aria-label={labels.ariaLabel}>
      <div className="flex items-center gap-1 rounded-full bg-surface-2 p-1.5 sm:gap-2">
      {meta.hasPreviousPage ? (
        <Link href={hrefForPage(meta.page - 1)} className={linkClass} aria-label={labels.previous} rel="prev">
          <ChevronLeft aria-hidden className="size-5 rtl:rotate-180" />
        </Link>
      ) : (
        <span className={cn(control, "text-ink-soft/40")}><ChevronLeft aria-hidden className="size-5 rtl:rotate-180" /></span>
      )}
      {start > 1 ? (
        <span className="hidden items-center gap-2 sm:flex">
          <Link className={linkClass} href={hrefForPage(1)}>1</Link>
          {start > 2 ? <span aria-hidden>…</span> : null}
        </span>
      ) : null}
      {pages.map((page) => page === meta.page ? (
        <span key={page} aria-current="page" className={cn(control, "bg-primary text-on-primary shadow-rest")}>{page}</span>
      ) : (
        <Link key={page} className={linkClass} href={hrefForPage(page)}>{page}</Link>
      ))}
      {end < meta.totalPages ? (
        <span className="hidden items-center gap-2 sm:flex">
          {end < meta.totalPages - 1 ? <span aria-hidden>…</span> : null}
          <Link className={linkClass} href={hrefForPage(meta.totalPages)}>{meta.totalPages}</Link>
        </span>
      ) : null}
      {meta.hasNextPage ? (
        <Link href={hrefForPage(meta.page + 1)} className={linkClass} aria-label={labels.next} rel="next">
          <ChevronRight aria-hidden className="size-5 rtl:rotate-180" />
        </Link>
      ) : (
        <span className={cn(control, "text-ink-soft/40")}><ChevronRight aria-hidden className="size-5 rtl:rotate-180" /></span>
      )}
      </div>
      <p className="text-sm font-medium text-ink-soft" aria-live="polite">{labels.pageLabel}</p>
    </nav>
  );
};
