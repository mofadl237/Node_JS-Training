"use client";

import type { KeyboardEvent, RefObject } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import type { IEgyptAddressOption } from "@/interface";

interface IProps {
  id: string;
  listId: string;
  value: string;
  query: string;
  isOpen: boolean;
  placeholder: string;
  searchPlaceholder: string;
  disabled?: boolean;
  hasError?: boolean;
  describedBy?: string;
  activeDescendant?: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onFocus: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onToggle: () => void;
  options: readonly IEgyptAddressOption[];
  selectedId: string;
  onSelectId: (id: string) => void;
}

const CheckoutLocationInput = ({
  id,
  listId,
  value,
  query,
  isOpen,
  placeholder,
  searchPlaceholder,
  disabled,
  hasError,
  describedBy,
  activeDescendant,
  inputRef,
  onFocus,
  onBlur,
  onChange,
  onKeyDown,
  onToggle,
  options, selectedId, onSelectId,
}: IProps) => (
  <div className="relative">
    <Input
      ref={inputRef}
      id={id}
      role="combobox"
      aria-autocomplete="list"
      aria-expanded={isOpen}
      aria-controls={isOpen ? listId : undefined}
      aria-invalid={hasError}
      aria-activedescendant={activeDescendant}
      aria-describedby={describedBy || undefined}
      value={isOpen ? query : value}
      placeholder={isOpen ? searchPlaceholder : placeholder}
      onFocus={onFocus}
      onClick={onFocus}
      onBlur={onBlur}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      disabled={disabled}
      hasError={hasError}
      autoComplete="off"
      enterKeyHint="done"
      maxLength={60}
      className={cn("pe-11 text-base disabled:bg-surface-2", isOpen && "ps-10")}
    />
    {isOpen && <Search
      aria-hidden
      className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft"
    />}
    {options.length ? <div className="absolute end-0 top-0 grid h-full w-11 place-items-center rounded-md focus-within:ring-2 focus-within:ring-primary">
      <ChevronDown aria-hidden className="size-4 text-primary" />
      <select aria-label={placeholder} value={selectedId} disabled={disabled}
        className="absolute inset-0 size-full cursor-pointer text-base opacity-0"
        onChange={event => onSelectId(event.target.value)}>
        <option value="" disabled>{placeholder}</option>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div> : <button
      type="button"
      tabIndex={-1}
      disabled={disabled}
      aria-label={placeholder}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onToggle}
      className="absolute end-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-sm text-ink-soft transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus:outline-2 focus:outline-primary"
    >
      <ChevronDown
        aria-hidden
        className={cn("size-4 motion-safe:transition-transform duration-150", isOpen && "rotate-180 text-primary")}
      />
    </button>}
  </div>
);

export default CheckoutLocationInput;
