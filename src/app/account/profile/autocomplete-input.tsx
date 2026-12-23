"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function useDebouncedValue(value: string, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export type SuggestionItem = {
  key: string | number;
  label: string;
  description?: string;
};

export function SuggestionDropdown({
  open,
  items,
  isFetching,
  isError,
  onSelect,
  className,
}: {
  open: boolean;
  items: SuggestionItem[];
  isFetching: boolean;
  isError: boolean;
  onSelect: (key: string | number) => void;
  className?: string;
}) {
  if (!open) return null;

  return (
    <div
      className={cn(
        "absolute top-full right-0 left-0 z-40 mt-1.5 max-h-60 overflow-y-auto rounded-[14px] border border-pine/20 bg-white p-1.5 text-label text-pine shadow-lg",
        className,
      )}
    >
      {isFetching ? (
        <p className="px-3 py-2.5 font-normal text-pine/70">Шукаємо…</p>
      ) : isError ? (
        <p className="px-3 py-2.5 font-normal text-berry">
          Не вдалося завантажити підказки.
        </p>
      ) : items.length === 0 ? (
        <p className="px-3 py-2.5 font-normal text-pine/70">
          Нічого не знайдено.
        </p>
      ) : (
        <ul className="grid gap-0.5">
          {items.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                className="flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[10px] px-3 py-2 text-left font-normal outline-none hover:bg-ivory focus-visible:bg-ivory"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSelect(item.key)}
              >
                <span className="font-bold text-pine">{item.label}</span>
                {item.description && (
                  <span className="text-caption text-pine/70">
                    {item.description}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
