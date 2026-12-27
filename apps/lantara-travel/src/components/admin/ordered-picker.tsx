"use client";

import { LuArrowDown, LuArrowUp, LuX } from "react-icons/lu";
import { Button } from "@/components/ui/button";

interface Option {
  id: string;
  label: string;
  hint?: string;
}

/** Pick items from a list and control their display order. Used by the homepage CMS. */
export function OrderedPicker({
  label,
  options,
  selectedIds,
  onChange,
}: {
  label: string;
  options: Option[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const selected = selectedIds
    .map((id) => options.find((option) => option.id === id))
    .filter((option): option is Option => Boolean(option));
  const unselected = options.filter((option) => !selectedIds.includes(option.id));

  const move = (index: number, direction: -1 | 1) => {
    const next = [...selectedIds];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div>
      <p className="text-[13px] font-semibold text-muted-text">{label}</p>
      {selected.length > 0 ? (
        <ol className="mt-2 space-y-1.5">
          {selected.map((option, index) => (
            <li
              key={option.id}
              className="flex items-center gap-2 rounded-lg border border-outline bg-white px-2.5 py-1.5 text-sm"
            >
              <span className="w-5 text-xs text-muted-text">{index + 1}.</span>
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={index === 0}
                onClick={() => move(index, -1)}
                aria-label={`Move ${option.label} up`}
              >
                <LuArrowUp className="size-3.5" aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={index === selected.length - 1}
                onClick={() => move(index, 1)}
                aria-label={`Move ${option.label} down`}
              >
                <LuArrowDown className="size-3.5" aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => onChange(selectedIds.filter((id) => id !== option.id))}
                aria-label={`Remove ${option.label}`}
              >
                <LuX className="size-3.5" aria-hidden />
              </Button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-2 rounded-lg bg-cream px-3 py-2 text-xs text-muted-text">
          Nothing selected yet.
        </p>
      )}
      {unselected.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {unselected.map((option) => (
            <Button
              key={option.id}
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => onChange([...selectedIds, option.id])}
            >
              + {option.label}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
