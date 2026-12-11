"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";

interface IProps {
  ids: readonly string[];
  labels: ReadonlyMap<string, string>;
  disabled: boolean;
  onRemove: (id: string) => void;
}

const SelectorChips = ({ ids, labels, disabled, onRemove }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.commerce.eligibility");

  // 2- handlers

  // 3- render
  if (ids.length === 0) return <p className="text-xs text-ink-soft">{t("selectedNone")}</p>;
  return (
    <ul className="flex flex-wrap gap-2">
      {ids.map((id) => (
        <li
          key={id}
          className="inline-flex max-w-full items-center gap-1 rounded-full bg-surface-2 py-1 ps-3 pe-1 text-xs text-ink"
        >
          <span className="truncate">{labels.get(id) ?? id}</span>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onRemove(id)}
            aria-label={t("remove")}
            className="grid size-5 place-items-center rounded-full hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
          >
            <X aria-hidden className="size-3" />
          </button>
        </li>
      ))}
    </ul>
  );
};

export default SelectorChips;
