"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { LuFileText, LuPlus, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { PublishStatusBadge } from "@/components/shared/status-badge";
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
import { Textarea } from "@/components/ui/textarea";
import { actorFrom, useSession } from "@/lib/auth";
import { formatDateTime, slugify } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { ContentPage } from "@/lib/types";
import {
  contentPageSchema,
  validationErrors,
  type ContentPageInput,
} from "@/lib/validation";

const inputClass = "h-10 bg-white";
const labelClass = "mb-1.5 text-[13px] font-semibold text-muted-text";

function emptyPage(): ContentPageInput {
  return { title: "", slug: "", content: "", status: "DRAFT", seoTitle: "", seoDescription: "" };
}

function PageEditorForm({
  page,
  onClose,
}: {
  page: ContentPage | null;
  onClose: () => void;
}) {
  const session = useSession();
  const actor = actorFrom(session);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [slugEdited, setSlugEdited] = useState(Boolean(page));

  const {
    register,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<ContentPageInput>({
    defaultValues: page
      ? {
          title: page.title,
          slug: page.slug,
          content: page.content,
          status: page.status,
          seoTitle: page.seoTitle,
          seoDescription: page.seoDescription,
        }
      : emptyPage(),
  });

  const onSubmit = (values: ContentPageInput) => {
    const parsed = contentPageSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      return;
    }
    setErrors({});
    const result = store.saveContentPage(parsed.data, page?.id ?? null, actor);
    if (!result.ok) {
      if (result.error.toLowerCase().includes("slug")) {
        setErrors({ slug: "Slug is already taken" });
      }
      toast.error(result.error);
      return;
    }
    toast.success(parsed.data.status === "PUBLISHED" ? "Page published" : "Page saved as draft");
    onClose();
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="page-title" className={labelClass}>Title</Label>
          <Input
            id="page-title"
            className={inputClass}
            aria-invalid={Boolean(errors.title)}
            {...register("title", {
              onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                if (!slugEdited) setValue("slug", slugify(event.target.value));
              },
            })}
          />
          {errors.title ? <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">{errors.title}</p> : null}
        </div>
        <div>
          <Label htmlFor="page-slug" className={labelClass}>Slug</Label>
          <Input
            id="page-slug"
            className={inputClass}
            aria-invalid={Boolean(errors.slug)}
            {...register("slug", { onChange: () => setSlugEdited(true) })}
          />
          {errors.slug ? <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">{errors.slug}</p> : null}
        </div>
      </div>
      <div>
        <Label htmlFor="page-content" className={labelClass}>Content</Label>
        <Textarea
          id="page-content"
          rows={10}
          className="bg-white"
          aria-invalid={Boolean(errors.content)}
          {...register("content")}
        />
        <p className="mt-1.5 text-xs text-muted-text">
          Plain text only — separate paragraphs with a blank line. Rendered as text, never as raw HTML.
        </p>
        {errors.content ? <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">{errors.content}</p> : null}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="page-status" className={labelClass}>Status</Label>
          <select id="page-status" className="h-10 w-full rounded-lg border border-input bg-white px-2.5 text-sm" {...register("status")}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>
        <div>
          <Label htmlFor="page-seo-title" className={labelClass}>SEO title</Label>
          <Input id="page-seo-title" className={inputClass} {...register("seoTitle")} />
        </div>
      </div>
      <div>
        <Label htmlFor="page-seo-desc" className={labelClass}>SEO description</Label>
        <Textarea id="page-seo-desc" rows={2} className="bg-white" {...register("seoDescription")} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {page ? "Save changes" : "Create page"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ContentPagesAdminPage() {
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<ContentPage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContentPage | null>(null);

  const pages = [...data.contentPages].sort((a, b) => a.title.localeCompare(b.title));

  const openNew = () => {
    setEditing(null);
    setEditorOpen(true);
  };
  const openEdit = (page: ContentPage) => {
    setEditing(page);
    setEditorOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const result = store.deleteContentPage(deleteTarget.id, actor);
    if (!result.ok) toast.error(result.error);
    else toast.success("Page deleted");
    setDeleteTarget(null);
  };

  return (
    <>
      <PageHeader
        title="Website pages"
        description="About, contact introduction, FAQ and legal pages. Legal content stays in draft until reviewed."
        actions={
          <Button size="sm" className="rounded-full px-4" onClick={openNew}>
            <LuPlus className="size-4" aria-hidden /> New page
          </Button>
        }
      />

      {pages.length === 0 ? (
        <EmptyState
          icon={<LuFileText className="size-5" aria-hidden />}
          title="No pages yet"
          description="Create static pages such as About, FAQ or Privacy Policy."
          action={<Button className="rounded-full" onClick={openNew}>New page</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pages.map((page) => (
            <article key={page.id} className="flex flex-col rounded-2xl border border-outline bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-heading text-xl font-semibold">{page.title}</h3>
                  <p className="font-mono text-xs text-muted-text">/{page.slug}</p>
                </div>
                <PublishStatusBadge status={page.status} />
              </div>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-text">
                {page.content}
              </p>
              <p className="mt-3 text-xs text-muted-text">
                Updated {formatDateTime(page.updatedAt)}
                {page.publishedAt ? ` · Published ${formatDateTime(page.publishedAt)}` : ""}
              </p>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => openEdit(page)}>
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => setDeleteTarget(page)}
                  disabled={page.slug === "about"}
                  title={page.slug === "about" ? "The About page is required by the public site" : undefined}
                >
                  <LuTrash2 className="size-4" aria-hidden /> Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${editing.title}` : "New page"}</DialogTitle>
            <DialogDescription>
              Published pages are available to the public site immediately after saving.
            </DialogDescription>
          </DialogHeader>
          {editorOpen ? <PageEditorForm key={editing?.id ?? "new"} page={editing} onClose={() => setEditorOpen(false)} /> : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete ${deleteTarget?.title ?? "page"}?`}
        description="This removes the page permanently from the demo data."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </>
  );
}
