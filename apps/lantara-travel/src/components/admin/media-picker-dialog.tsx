"use client";

import { useMemo, useState } from "react";
import { LuSearch } from "react-icons/lu";
import { AppImage } from "@/components/shared/app-image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDemoData } from "@/lib/store";

/** Lets CMS forms pick an image from the media library (or fall back to typing a URL). */
export function MediaPickerDialog({
  open,
  onOpenChange,
  onSelect,
  title = "Choose an image",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (url: string, alt: string) => void;
  title?: string;
}) {
  const data = useDemoData();
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.media.filter((item) =>
      !needle
        ? true
        : `${item.altText} ${item.fileName}`.toLowerCase().includes(needle),
    );
  }, [data.media, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Select from the media library. Upload new files in Media Library.
          </DialogDescription>
        </DialogHeader>
        <div className="relative">
          <LuSearch
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-text"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by alt text or file name"
            aria-label="Search media"
            className="h-9 bg-white pl-9"
          />
        </div>
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-text">No media matches your search.</p>
        ) : (
          <div className="grid max-h-[50vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.url, item.altText);
                  onOpenChange(false);
                }}
                className="group overflow-hidden rounded-xl border border-outline text-left outline-none hover:border-primary focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <AppImage src={item.url} alt={item.altText} className="aspect-[4/3] w-full" />
                <span className="block truncate px-2.5 py-2 text-xs text-muted-text group-hover:text-foreground">
                  {item.altText || item.fileName}
                </span>
              </button>
            ))}
          </div>
        )}
        <div className="flex justify-end">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
