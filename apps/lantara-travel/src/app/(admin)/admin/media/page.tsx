"use client";

import { useRef, useState } from "react";
import { LuCopy, LuImagePlus, LuImages, LuLink, LuSearch, LuTrash2, LuUpload } from "react-icons/lu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { PageHeader } from "@/components/admin/page-header";
import { AppImage } from "@/components/shared/app-image";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { actorFrom, useSession } from "@/lib/auth";
import { store, useDemoData } from "@/lib/store";
import type { Media } from "@/lib/types";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function MediaLibraryPage() {
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlValue, setUrlValue] = useState("");
  const [altValue, setAltValue] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [altTarget, setAltTarget] = useState<Media | null>(null);
  const [altDraft, setAltDraft] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Media | null>(null);

  const needle = query.trim().toLowerCase();
  const items = data.media.filter((item) =>
    !needle ? true : `${item.altText} ${item.fileName}`.toLowerCase().includes(needle),
  );

  const handleUpload = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Only JPEG, PNG and WebP images are allowed.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("File is larger than the 2 MB demo limit.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => toast.error("Could not read that file.");
    reader.onload = () => {
      const url = typeof reader.result === "string" ? reader.result : "";
      if (!url) {
        toast.error("Could not read that file.");
        return;
      }
      const altText = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      const result = store.addMedia(
        { url, altText, fileName: file.name, mimeType: file.type, size: file.size },
        actor,
      );
      if (!result.ok) toast.error(result.error);
      else toast.success("Image uploaded to the demo library");
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submitUrl = () => {
    const trimmed = urlValue.trim();
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setUrlError("Enter a complete image URL starting with http:// or https://");
      return;
    }
    const fileName = trimmed.split("/").pop()?.split("?")[0] || "remote-image";
    const result = store.addMedia(
      { url: trimmed, altText: altValue.trim() || fileName, fileName, mimeType: "image/jpeg", size: 0 },
      actor,
    );
    if (!result.ok) {
      setUrlError(result.error);
      return;
    }
    toast.success("Image added from URL");
    setUrlValue("");
    setAltValue("");
    setUrlError(null);
    setUrlOpen(false);
  };

  const saveAlt = () => {
    if (!altTarget) return;
    const result = store.updateMediaAlt(altTarget.id, altDraft, actor);
    if (!result.ok) toast.error(result.error);
    else toast.success("Alt text updated");
    setAltTarget(null);
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Image URL copied");
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const result = store.deleteMedia(deleteTarget.id, actor);
    if (!result.ok) toast.error(result.error);
    else toast.success("Image deleted");
    setDeleteTarget(null);
  };

  return (
    <>
      <PageHeader
        title="Media library"
        description="Images used by destinations, packages and homepage content. Demo uploads are stored in this browser (max 2 MB, JPEG/PNG/WebP)."
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_TYPES.join(",")}
              className="sr-only"
              id="media-upload"
              onChange={(event) => handleUpload(event.target.files?.[0])}
            />
            <Button asChild variant="outline" size="sm" className="rounded-full px-4">
              <label htmlFor="media-upload" className="cursor-pointer">
                <LuUpload className="size-4" aria-hidden /> Upload image
              </label>
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-full px-4"
              onClick={() => {
                setUrlError(null);
                setUrlOpen(true);
              }}
            >
              <LuLink className="size-4" aria-hidden /> Add from URL
            </Button>
          </>
        }
      />

      <div className="relative mb-5 max-w-md">
        <LuSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-text" aria-hidden />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by alt text or file name"
          aria-label="Search media"
          className="h-9 bg-white pl-9"
        />
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<LuImages className="size-5" aria-hidden />}
          title={data.media.length === 0 ? "No images yet" : "No images match your search"}
          description="Upload an image or add one by URL."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-outline bg-white">
              <AppImage src={item.url} alt={item.altText} className="aspect-[4/3] w-full" />
              <div className="flex flex-1 flex-col p-3.5">
                <p className="truncate text-sm font-medium" title={item.altText}>
                  {item.altText || item.fileName}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-text">
                  {item.fileName} · {item.size > 0 ? formatSize(item.size) : "External URL"}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => copyUrl(item.url)}
                    aria-label={`Copy URL for ${item.altText || item.fileName}`}
                    title="Copy URL"
                  >
                    <LuCopy className="size-4" aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setAltTarget(item);
                      setAltDraft(item.altText);
                    }}
                  >
                    Edit alt
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="ml-auto text-destructive"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.altText || item.fileName}`}
                  >
                    <LuTrash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add by URL */}
      <Dialog open={urlOpen} onOpenChange={setUrlOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add image from URL</DialogTitle>
            <DialogDescription>Paste an image URL (for example an Unsplash link).</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="media-url" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Image URL
              </Label>
              <Input
                id="media-url"
                className="h-10 bg-white"
                placeholder="https://images.unsplash.com/…"
                value={urlValue}
                onChange={(event) => setUrlValue(event.target.value)}
                aria-invalid={Boolean(urlError)}
              />
              {urlError ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {urlError}
                </p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="media-alt" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Alt text
              </Label>
              <Input
                id="media-alt"
                className="h-10 bg-white"
                placeholder="Describe the image"
                value={altValue}
                onChange={(event) => setAltValue(event.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUrlOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitUrl}>
              <LuImagePlus className="size-4" aria-hidden /> Add image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit alt text */}
      <Dialog
        open={altTarget !== null}
        onOpenChange={(open) => {
          if (!open) setAltTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit alt text</DialogTitle>
            <DialogDescription>
              Alt text describes the image for screen readers and search engines.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="media-alt-edit" className="text-[13px] font-semibold text-muted-text">
              Alt text
            </Label>
            <Input
              id="media-alt-edit"
              className="h-10 bg-white"
              value={altDraft}
              onChange={(event) => setAltDraft(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAltTarget(null)}>
              Cancel
            </Button>
            <Button onClick={saveAlt}>Save alt text</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this image?"
        description="Images used by published content cannot be deleted until those references are removed."
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
      />
    </>
  );
}
