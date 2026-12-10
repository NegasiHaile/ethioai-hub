"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ChevronIcon } from "./Icons";

export interface SelectOption<T extends string | number> {
  value: T;
  label: string;
}

/** Styled, accessible replacement for a native <select> (listbox pattern). */
export default function Select<T extends string | number>({
  value,
  options,
  onChange,
  label,
  prefix,
  placeholder = "Select…",
  align = "left",
  className = "",
}: {
  value: T | null;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  /** Accessible name. */
  label: string;
  /** Muted text shown before the value, e.g. "Sort:". */
  prefix?: string;
  placeholder?: string;
  align?: "left" | "right";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number; width: number; maxHeight: number } | null>(null);
  const id = useId();
  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!root.current?.contains(t) && !list.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  // The list is rendered in a portal with fixed positioning, so scrollable
  // containers (like the filter sidebar) neither clip it nor grow because of it.
  const place = useCallback(() => {
    const b = button.current?.getBoundingClientRect();
    if (!b) return;
    const gap = 6;
    const below = window.innerHeight - b.bottom - gap - 8;
    const above = b.top - gap - 8;
    const up = below < 200 && above > below;
    const width = Math.max(b.width, 160);
    const left = align === "right" ? Math.max(8, b.right - width) : Math.min(b.left, window.innerWidth - width - 8);
    setPos(
      up
        ? { left, bottom: window.innerHeight - b.top + gap, width, maxHeight: Math.min(288, above) }
        : { left, top: b.bottom + gap, width, maxHeight: Math.min(288, below) },
    );
  }, [align]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const openList = () => {
    setActive(Math.max(0, selectedIndex));
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    const last = options.length - 1;
    if (e.key === "ArrowDown") setActive((a) => Math.min(last, a + 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      if (e.key === "Tab") return;
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`flex h-9 w-full items-center gap-1.5 rounded-lg border bg-surface pl-3 pr-2.5 text-left text-sm transition hover:border-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
          open ? "border-accent" : "border-line"
        }`}
      >
        {prefix && <span className="text-muted">{prefix}</span>}
        <span className={`flex-1 truncate font-medium ${selected ? "" : "font-normal text-muted"}`}>{selected?.label ?? placeholder}</span>
        <ChevronIcon width={14} height={14} className={`shrink-0 text-muted transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open &&
        pos &&
        createPortal(
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          style={{ position: "fixed", left: pos.left, top: pos.top, bottom: pos.bottom, minWidth: pos.width, maxHeight: pos.maxHeight }}
          className="thin-scroll z-[60] overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.3)]"
        >
          {options.map((o, i) => {
            const isSelected = i === selectedIndex;
            return (
              <li
                key={String(o.value)}
                id={`${id}-${i}`}
                data-index={i}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm ${
                  i === active ? "bg-accent-soft text-accent" : ""
                } ${isSelected ? "font-semibold" : ""}`}
              >
                <span className="flex-1">{o.label}</span>
                <CheckIcon width={14} height={14} className={isSelected ? "text-accent" : "invisible"} />
              </li>
            );
          })}
        </ul>,
          document.body,
        )}
    </div>
  );
}
