"use client";

import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TLocationComboItem } from "./locationCombobox.types";

interface IProps {
  listId: string;
  items: readonly TLocationComboItem[];
  activeIndex: number;
  selectedValue: string;
  query: string;
  emptyLabel: string;
  searchPlaceholder: string;
  emptyId: string;
  customLabel: (value: string) => string;
  onActiveIndexChange: (index: number) => void;
  onChoose: (item: TLocationComboItem) => void;
}

const CheckoutLocationListbox = ({
  listId,
  items,
  activeIndex,
  selectedValue,
  query,
  emptyLabel,
  searchPlaceholder,
  emptyId,
  customLabel,
  onActiveIndexChange,
  onChoose,
}: IProps) => (
  <ul
    id={listId}
    role="listbox"
    aria-label={searchPlaceholder}
    className="absolute inset-x-0 top-full z-50 mt-1 max-h-[min(15rem,35dvh)] overflow-y-auto overscroll-contain rounded-md border border-primary/20 bg-surface p-1 shadow-lg motion-safe:animate-page-in"
  >
    {items.map((item, index) => {
      const isActive = index === activeIndex;
      const isSelected = item.kind === "option" && item.option.value === selectedValue;
      return (
        <li
          key={item.kind === "custom" ? "custom" : item.option.value}
          id={`${listId}-${index}`}
          role="option"
          aria-selected={isSelected}
          onPointerDown={(event) => event.preventDefault()}
          onMouseMove={() => onActiveIndexChange(index)}
          onClick={() => onChoose(item)}
          className={cn(
            "flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-sm text-ink transition-colors duration-150",
            isActive ? "bg-primary/10" : "hover:bg-surface-2",
            item.kind === "custom" && "font-semibold text-primary",
            isSelected && "font-medium text-primary",
          )}
        >
          {item.kind === "custom" ? <Plus aria-hidden className="size-4 text-accent" /> : null}
          <span className="min-w-0 wrap-anywhere">
            {item.kind === "custom" ? customLabel(query.trim()) : item.option.label}
          </span>
          {isSelected && <Check aria-hidden className="ms-auto size-4 shrink-0" />}
        </li>
      );
    })}
    {!items.length ? (
      <li id={emptyId} role="status" className="px-3 py-2 text-sm text-ink-soft">
        {emptyLabel}
      </li>
    ) : null}
  </ul>
);

export default CheckoutLocationListbox;
