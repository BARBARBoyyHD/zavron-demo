"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { LuArchive, LuImage, LuPlus, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { MediaPickerDialog } from "@/components/admin/media-picker-dialog";
import { PageHeader } from "@/components/admin/page-header";
import { StringListField } from "@/components/admin/string-list-field";
import { AppImage } from "@/components/shared/app-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { actorFrom, useSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { Destination } from "@/lib/types";
import {
  destinationSchema,
  validationErrors,
  type DestinationInput,
} from "@/lib/validation";

const inputClass = "h-10 bg-white";
const labelClass = "mb-1.5 text-[13px] font-semibold text-muted-text";

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

function emptyValues(): DestinationInput {
  return {
    name: "",
    slug: "",
    region: "",
    shortDescription: "",
    description: "",
    coverUrl: "",
    galleryUrls: [],
    highlights: [],
    placesToVisit: [],
    isFeatured: false,
    status: "DRAFT",
    seoTitle: "",
    seoDescription: "",
  };
}

function toValues(destination: Destination): DestinationInput {
  return {
    name: destination.name,
    slug: destination.slug,
    region: destination.region,
    shortDescription: destination.shortDescription,
    description: destination.description,
    coverUrl: destination.coverUrl,
    galleryUrls: [...destination.galleryUrls],
    highlights: [...destination.highlights],
    placesToVisit: destination.placesToVisit.map((place) => ({ ...place })),
    isFeatured: destination.isFeatured,
    status: destination.status,
    seoTitle: destination.seoTitle,
    seoDescription: destination.seoDescription,
  };
}

export function DestinationForm({ destination }: { destination?: Destination }) {
  const router = useRouter();
  const session = useSession();
  const actor = actorFrom(session);
  const data = useDemoData();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [slugEdited, setSlugEdited] = useState(Boolean(destination));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"cover" | "gallery">("cover");
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    watch,
    formState: { isSubmitting },
  } = useForm<DestinationInput>({
    defaultValues: destination ? toValues(destination) : emptyValues(),
  });

  const placesArray = useFieldArray<DestinationInput, "placesToVisit">({ control, name: "placesToVisit" });
  const coverUrl = watch("coverUrl");
  const status = watch("status");

  const hasBookings = destination
    ? data.bookings.some((b) => b.destinationId === destination.id)
    : false;

  const onSubmit = (values: DestinationInput) => {
    const parsed = destinationSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setErrors({});
    const result = store.saveDestination(parsed.data, destination?.id ?? null, actor);
    if (!result.ok) {
      const message = result.error.toLowerCase().includes("slug")
        ? "That slug is already used by another destination."
        : result.error;
      setErrors({ slug: result.error.toLowerCase().includes("slug") ? "Slug is already taken" : "" });
      toast.error(message);
      return;
    }
    toast.success(destination ? "Destination updated" : "Destination created");
    router.push("/admin/destinations");
  };

  const openPicker = (target: "cover" | "gallery") => {
    setPickerTarget(target);
    setPickerOpen(true);
  };

  const handleArchive = () => {
    if (!destination) return;
    const result = store.archiveDestination(destination.id, actor);
    if (!result.ok) toast.error(result.error);
    else {
      toast.success("Destination archived");
      router.push("/admin/destinations");
    }
    setArchiveOpen(false);
  };

  const handleDelete = () => {
    if (!destination) return;
    const result = store.deleteDestination(destination.id, actor);
    if (!result.ok) toast.error(result.error);
    else {
      toast.success("Destination deleted");
      router.push("/admin/destinations");
    }
    setDeleteOpen(false);
  };

  return (
    <>
      <PageHeader
        title={destination ? `Edit ${destination.name}` : "New destination"}
        description="Destinations appear publicly once their status is Published."
        actions={
          <>
            {destination && destination.status !== "ARCHIVED" ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setArchiveOpen(true)}>
                <LuArchive className="size-4" aria-hidden /> Archive
              </Button>
            ) : null}
            {destination ? (
              <Button type="button" variant="outline" size="sm" className="text-destructive" onClick={() => setDeleteOpen(true)}>
                <LuTrash2 className="size-4" aria-hidden /> Delete
              </Button>
            ) : null}
          </>
        }
      />

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Basics</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="dest-name" className={labelClass}>Name</Label>
                <Input
                  id="dest-name"
                  className={inputClass}
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", {
                    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                      if (!slugEdited) setValue("slug", slugify(event.target.value));
                    },
                  })}
                />
                <ErrorText message={errors.name} />
              </div>
              <div>
                <Label htmlFor="dest-slug" className={labelClass}>Slug</Label>
                <Input
                  id="dest-slug"
                  className={inputClass}
                  aria-invalid={Boolean(errors.slug)}
                  {...register("slug", { onChange: () => setSlugEdited(true) })}
                />
                <ErrorText message={errors.slug} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="dest-region" className={labelClass}>Province or region</Label>
                <Input id="dest-region" className={inputClass} {...register("region")} />
                <ErrorText message={errors.region} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="dest-short" className={labelClass}>Short description</Label>
                <Textarea id="dest-short" rows={2} className="bg-white" {...register("shortDescription")} />
                <ErrorText message={errors.shortDescription} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="dest-desc" className={labelClass}>Full description</Label>
                <Textarea id="dest-desc" rows={6} className="bg-white" {...register("description")} />
                <ErrorText message={errors.description} />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Cover & gallery</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_200px]">
              <div>
                <Label htmlFor="dest-cover" className={labelClass}>Cover image URL</Label>
                <div className="flex gap-2">
                  <Input id="dest-cover" className={inputClass} {...register("coverUrl")} />
                  <Button type="button" variant="outline" size="sm" className="h-10 shrink-0" onClick={() => openPicker("cover")}>
                    <LuImage className="size-4" aria-hidden /> Library
                  </Button>
                </div>
                <ErrorText message={errors.coverUrl} />
                <p className="mt-1.5 text-xs text-muted-text">
                  Required to publish. Paste an Unsplash URL or pick from the media library.
                </p>
              </div>
              <AppImage src={coverUrl} alt="Cover preview" className="aspect-[4/3] w-full rounded-xl" />
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <Label className={labelClass}>Gallery images</Label>
                <Button type="button" variant="outline" size="sm" onClick={() => openPicker("gallery")}>
                  <LuImage className="size-4" aria-hidden /> Add from library
                </Button>
              </div>
              <div className="mt-2">
                <Controller
                  control={control}
                  name="galleryUrls"
                  render={({ field }) => (
                    <StringListField
                      values={field.value}
                      onChange={field.onChange}
                      placeholder="https://images.unsplash.com/…"
                      addLabel="Add URL"
                      emptyText="No gallery images yet."
                    />
                  )}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Highlights</h3>
            <Controller
              control={control}
              name="highlights"
              render={({ field }) => (
                <StringListField
                  values={field.value}
                  onChange={field.onChange}
                  placeholder="e.g. Sunrise at the viewpoint"
                  addLabel="Add highlight"
                  emptyText="No highlights yet."
                />
              )}
            />
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-heading text-xl font-semibold">Places to visit</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => placesArray.append({ name: "", description: "" })}
              >
                <LuPlus className="size-4" aria-hidden /> Add place
              </Button>
            </div>
            <div className="space-y-3">
              {placesArray.fields.map((field, index) => (
                <div key={field.id} className="rounded-xl border border-outline p-3">
                  <div className="flex gap-2">
                    <Input
                      className={inputClass}
                      placeholder="Place name"
                      aria-label={`Place ${index + 1} name`}
                      {...register(`placesToVisit.${index}.name`)}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => placesArray.remove(index)} aria-label="Remove place">
                      <LuTrash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                  <Textarea
                    rows={2}
                    className="mt-2 bg-white"
                    placeholder="Short description"
                    aria-label={`Place ${index + 1} description`}
                    {...register(`placesToVisit.${index}.description`)}
                  />
                </div>
              ))}
              {placesArray.fields.length === 0 ? (
                <p className="rounded-lg bg-cream px-3 py-2 text-xs text-muted-text">No places added yet.</p>
              ) : null}
            </div>
          </section>
        </div>

        <aside className="space-y-6 xl:col-span-4">
          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Publication</h3>
            <div>
              <Label htmlFor="dest-status" className={labelClass}>Status</Label>
              <select
                id="dest-status"
                className="h-10 w-full rounded-lg border border-input bg-white px-2.5 text-sm"
                {...register("status")}
              >
                <option value="DRAFT">Draft — hidden from the public site</option>
                <option value="PUBLISHED">Published — visible publicly</option>
                <option value="ARCHIVED">Archived — kept for history</option>
              </select>
              {errors.status ? <ErrorText message={errors.status} /> : null}
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl bg-cream px-3.5 py-3">
              <div>
                <Label htmlFor="dest-featured" className="text-sm font-medium">Featured</Label>
                <p className="text-xs text-muted-text">Highlighted on the landing page</p>
              </div>
              <Controller
                control={control}
                name="isFeatured"
                render={({ field }) => (
                  <Switch id="dest-featured" checked={field.value} onCheckedChange={field.onChange} />
                )}
              />
            </div>
            {status === "PUBLISHED" ? (
              <p className="text-xs text-muted-text">
                Publishing requires a name, slug, region, short description, description and cover image.
              </p>
            ) : null}
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">SEO</h3>
            <div>
              <Label htmlFor="dest-seo-title" className={labelClass}>SEO title</Label>
              <Input id="dest-seo-title" className={inputClass} {...register("seoTitle")} />
              <p className="mt-1 text-xs text-muted-text">Defaults to the destination name.</p>
            </div>
            <div>
              <Label htmlFor="dest-seo-desc" className={labelClass}>SEO description</Label>
              <Textarea id="dest-seo-desc" rows={3} className="bg-white" {...register("seoDescription")} />
              <p className="mt-1 text-xs text-muted-text">Defaults to the short description.</p>
            </div>
          </section>

          <div className="sticky bottom-4 flex gap-2 rounded-2xl border border-outline bg-white/95 p-3 shadow-sm backdrop-blur">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {destination ? "Save changes" : "Create destination"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push("/admin/destinations")}>
              Cancel
            </Button>
          </div>
          {hasBookings ? (
            <p className="text-xs text-muted-text">
              This destination has bookings, so it can only be archived — deleting is blocked to keep
              booking history intact.
            </p>
          ) : null}
        </aside>
      </form>

      <MediaPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(url) => {
          if (pickerTarget === "cover") setValue("coverUrl", url, { shouldDirty: true });
          else setValue("galleryUrls", [...(getValues("galleryUrls") ?? []), url], { shouldDirty: true });
        }}
      />

      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title={`Archive ${destination?.name ?? "destination"}?`}
        description="Archived destinations are hidden from the public website but kept for booking history."
        confirmLabel="Archive"
        onConfirm={handleArchive}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${destination?.name ?? "destination"}?`}
        description="Deleting is only allowed when the destination has no packages or bookings. This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </>
  );
}
