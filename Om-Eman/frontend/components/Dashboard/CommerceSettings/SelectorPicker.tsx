"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import { useSelectorSearch } from "@/hooks/useSelectorSearch";
import type { TSelectorKind } from "@/interface";
import type { TLocale } from "@/lib/locale";
import SelectorChips from "./SelectorChips";

interface IProps {
  kind: TSelectorKind;
  label: string;
  selected: readonly string[];
  locale: TLocale;
  disabled: boolean;
  onChange: (ids: string[]) => void;
}

const SelectorPicker = ({ kind, label, selected, locale, disabled, onChange }: IProps) => {
  // 1- state
  const t = useTranslations("dashboard.commerce.eligibility");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const { items, isLoading, isError } = useSelectorSearch(kind, query, locale);
  const labels = useMemo(
    () => new Map([...Object.entries(picked), ...items.map((item) => [item.id, item.label] as const)]),
    [items, picked],
  );

  // 2- handlers
  const toggle = (id: string, itemLabel?: string) => {
    if (itemLabel) setPicked((current) => ({ ...current, [id]: itemLabel }));
    onChange(selected.includes(id) ? selected.filter((entry) => entry !== id) : [...selected, id]);
  };

  // 3- render
  return (
    <div className="space-y-2 rounded-sm border border-ink/10 p-3">
      <p className="text-sm font-medium text-ink">{label}</p>
      <SelectorChips
        ids={selected}
        labels={labels}
        disabled={disabled}
        onRemove={(id) => toggle(id)}
      />
      <Input
        type="search"
        value={query}
        disabled={disabled}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t("searchPlaceholder")}
        aria-label={label}
      />
      {isLoading ? <p className="text-xs text-ink-soft">{t("searching")}</p> : null}
      {isError ? <p role="alert" className="text-xs text-danger">{t("searchError")}</p> : null}
      {!isLoading && !isError && items.length === 0 ? (
        <p className="text-xs text-ink-soft">{t("noResults")}</p>
      ) : null}
      <ul className="max-h-40 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const isSelected = selected.includes(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                onClick={() => toggle(item.id, item.label)}
                className="flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1 text-start text-sm text-ink transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 aria-pressed:bg-primary/10"
              >
                <span className="truncate">{item.label}</span>
                <span className="shrink-0 text-xs text-ink-soft">
                  {t(isSelected ? "selected" : "add")}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SelectorPicker;
