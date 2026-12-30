"use client";

import { memo, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { IEgyptAddressOption } from "@/interface";
import { normalizeLocationName, searchEgyptAddressOptions } from "@/lib/egyptAddresses";
import CheckoutLocationInput from "./CheckoutLocationInput";
import CheckoutLocationListbox from "./CheckoutLocationListbox";
import type { TLocationComboItem } from "./locationCombobox.types";

interface IProps {
  id: string;
  nextFieldId?: string;
  options: readonly IEgyptAddressOption[];
  value: string;
  fallbackValue?: string;
  placeholder: string;
  searchPlaceholder: string;
  emptyLabel: string;
  customLabel: (value: string) => string;
  disabled?: boolean;
  hasError?: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
  onCustomValue?: (value: string) => void;
}

const CheckoutLocationCombobox = ({
  id,
  nextFieldId,
  options,
  value,
  fallbackValue,
  placeholder,
  searchPlaceholder,
  emptyLabel,
  customLabel,
  disabled,
  hasError,
  describedBy,
  onChange,
  onCustomValue,
}: IProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const advance = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = `${useId()}-listbox`;
  const emptyId = `${id}-empty`;
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? fallbackValue ?? "";

  const { items, exact } = useMemo(() => {
    if (!isOpen) return { items: [], exact: [] };
    const matches = searchEgyptAddressOptions(options, query);
    const normalized = normalizeLocationName(query);
    const exact = normalized ? matches.filter((o) => o.searchNames.includes(normalized)) : [];
    const items: TLocationComboItem[] = matches.map((option) => ({ kind: "option", option }));
    if (onCustomValue && query.trim().length >= 2 && !exact.length) items.push({ kind: "custom" });
    return { items, exact };
  }, [options, query, onCustomValue, isOpen]);

  const finishSelection = () => {
    setIsOpen(false);
    setQuery("");
    requestAnimationFrame(() => {
      advance.current = false;
      if (!inputRef.current) return;
      if (nextFieldId) document.getElementById(nextFieldId)?.focus();
      else inputRef.current.blur();
    });
  };

  const choose = (item?: TLocationComboItem) => {
    if (!item) return;
    advance.current = true;
    if (item.kind === "custom") onCustomValue?.(query.trim());
    else onChange(item.option.value);
    finishSelection();
  };

  const handleBlur = () => {
    if (!isOpen || advance.current) return;
    if (exact.length === 1) onChange(exact[0].value);
    else if (items[0]?.kind === "custom") onCustomValue?.(query.trim());
    setIsOpen(false);
  };

  const open = () => {
    if (disabled || isOpen) return;
    setQuery("");
    setActiveIndex(0);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) return open();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const index = Math.max(0, Math.min(activeIndex + delta, items.length - 1));
      setActiveIndex(index);
      document.getElementById(`${listId}-${index}`)?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (event.key === "Enter" && isOpen) {
      event.preventDefault();
      choose(items[activeIndex]);
    }
  };

  const describedByValue = [describedBy, isOpen && !items.length ? emptyId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative">
      <CheckoutLocationInput
        id={id}
        listId={listId}
        value={selectedLabel}
        query={query}
        isOpen={isOpen}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        disabled={disabled}
        hasError={hasError}
        describedBy={describedByValue}
        activeDescendant={isOpen && items.length ? `${listId}-${activeIndex}` : undefined}
        inputRef={inputRef}
        onFocus={open}
        onBlur={handleBlur}
        onChange={(next) => {
          setQuery(next);
          setActiveIndex(0);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        onToggle={() => (isOpen ? setIsOpen(false) : open())}
        options={options}
        selectedId={value}
        onSelectId={id => { advance.current = true; onChange(id); finishSelection(); }}
      />
      {isOpen ? (
        <CheckoutLocationListbox
          listId={listId}
          items={items}
          activeIndex={activeIndex}
          selectedValue={value}
          query={query}
          emptyLabel={emptyLabel}
          searchPlaceholder={searchPlaceholder}
          emptyId={emptyId}
          customLabel={customLabel}
          onActiveIndexChange={setActiveIndex}
          onChoose={choose}
        />
      ) : null}
    </div>
  );
};

export default memo(CheckoutLocationCombobox);
