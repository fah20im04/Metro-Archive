"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";

type Option = {
  value: string;
  label: string;
};

type SelectFieldProps = {
  id: string;
  value: string;
  placeholder: string;
  icon?: LucideIcon;
  options: Option[];
  required?: boolean;
  // Accessible name when there is no visible <label htmlFor={id}>.
  ariaLabel?: string;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
};

// Themed replacement for a native <select>. The browser's own option list
// can't be styled, so this renders its own listbox using the theme tokens.
export default function SelectField({
  id,
  value,
  placeholder,
  icon: Icon,
  options,
  required = false,
  ariaLabel,
  onChange,
}: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  // Close when clicking outside.
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const item = listRef.current?.children[activeIndex] as
      HTMLElement | undefined;
    item?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const openList = () => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const choose = (option: Option) => {
    // The parent handler only reads target.name and target.value.
    onChange({
      target: { name: id, value: option.value },
    } as ChangeEvent<HTMLSelectElement>);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, options.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (options[activeIndex]) choose(options[activeIndex]);
        break;
      case "Escape":
        // Close only the list, not a surrounding modal.
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        // Jump to the first option starting with the typed letter.
        if (event.key.length === 1) {
          const letter = event.key.toLowerCase();
          const match = options.findIndex((option) =>
            option.label.toLowerCase().startsWith(letter),
          );
          if (match >= 0) setActiveIndex(match);
        }
    }
  };

  return (
    <div ref={rootRef} className="relative">
      {Icon && (
        <Icon
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
        />
      )}

      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={
          open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center rounded-xl border bg-surface py-3.5 pr-11 ${
          Icon ? "pl-11" : "pl-4"
        } text-left text-sm outline-none transition hover:border-strong focus:border-primary focus:ring-4 focus:ring-primary/10 ${
          open ? "border-primary ring-4 ring-primary/10" : "border-default"
        } ${selected ? "text-foreground" : "text-muted-foreground/80"}`}
      >
        <span className="truncate">
          {selected ? selected.label : placeholder}
        </span>
      </button>

      <ChevronDown
        size={18}
        className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-transform duration-200 ${
          open ? "rotate-180 text-primary" : ""
        }`}
      />

      {/* Keeps native "required" validation working on submit. */}
      <input
        tabIndex={-1}
        aria-hidden="true"
        name={id}
        value={value}
        required={required}
        onChange={() => {}}
        onFocus={() => buttonRef.current?.focus()}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px w-full opacity-0"
      />

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-labelledby={id}
          className={`absolute left-0 right-0 top-full z-50 mt-2 max-h-64 overflow-y-auto rounded-xl border border-default bg-surface p-1.5 shadow-lg`}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;

            return (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={isSelected}
                onPointerEnter={() => setActiveIndex(index)}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  isSelected
                    ? "bg-primary-light font-semibold text-primary"
                    : isActive
                      ? "bg-surface-secondary text-foreground"
                      : "text-foreground"
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check size={16} className="shrink-0" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
