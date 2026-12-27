"use client";

import { LuPlus, LuTrash2 } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Controlled editor for string arrays (highlights, gallery URLs, inclusions).
 * RHF 7.94's useFieldArray only supports arrays of objects, so primitive lists use this.
 */
export function StringListField({
  values,
  onChange,
  placeholder,
  addLabel = "Add",
  emptyText = "Nothing added yet.",
  inputClassName = "h-10 bg-white",
}: {
  values: string[] | undefined;
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  emptyText?: string;
  inputClassName?: string;
}) {
  const list = values ?? [];
  return (
    <div className="space-y-2">
      {list.map((value, index) => (
        <div key={index} className="flex gap-2">
          <Input
            className={inputClassName}
            value={value}
            placeholder={placeholder}
            aria-label={`Item ${index + 1}`}
            onChange={(event) => {
              const next = [...list];
              next[index] = event.target.value;
              onChange(next);
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onChange(list.filter((_, itemIndex) => itemIndex !== index))}
            aria-label={`Remove item ${index + 1}`}
          >
            <LuTrash2 className="size-4" aria-hidden />
          </Button>
        </div>
      ))}
      {list.length === 0 ? (
        <p className="rounded-lg bg-cream px-3 py-2 text-xs text-muted-text">{emptyText}</p>
      ) : null}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...list, ""])}>
        <LuPlus className="size-4" aria-hidden /> {addLabel}
      </Button>
    </div>
  );
}
