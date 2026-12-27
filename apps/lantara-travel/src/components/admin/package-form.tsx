"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import {
  LuArchive,
  LuArrowDown,
  LuArrowUp,
  LuImage,
  LuPlus,
  LuTrash2,
} from "react-icons/lu";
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
import { formatRupiah, slugify } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { TravelPackage } from "@/lib/types";
import {
  packageSchema,
  validationErrors,
  type PackageInput,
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

function newDay(dayNumber: number) {
  return { id: `day-${crypto.randomUUID().slice(0, 8)}`, dayNumber, title: "", description: "" };
}

function emptyValues(destinationId: string): PackageInput {
  return {
    destinationId,
    name: "",
    slug: "",
    shortDescription: "",
    description: "",
    coverUrl: "",
    galleryUrls: [],
    durationDays: 4,
    durationNights: 3,
    pricePerPerson: null,
    minTravelers: 2,
    maxTravelers: 8,
    includedServices: [],
    excludedServices: [],
    importantInformation: "",
    itinerary: [],
    isFeatured: false,
    status: "DRAFT",
    seoTitle: "",
    seoDescription: "",
  };
}

function toValues(pkg: TravelPackage): PackageInput {
  return {
    destinationId: pkg.destinationId,
    name: pkg.name,
    slug: pkg.slug,
    shortDescription: pkg.shortDescription,
    description: pkg.description,
    coverUrl: pkg.coverUrl,
    galleryUrls: [...pkg.galleryUrls],
    durationDays: pkg.durationDays,
    durationNights: pkg.durationNights,
    pricePerPerson: pkg.pricePerPerson,
    minTravelers: pkg.minTravelers,
    maxTravelers: pkg.maxTravelers,
    includedServices: [...pkg.includedServices],
    excludedServices: [...pkg.excludedServices],
    importantInformation: pkg.importantInformation,
    itinerary: pkg.itinerary.map((day) => ({ ...day })),
    isFeatured: pkg.isFeatured,
    status: pkg.status,
    seoTitle: pkg.seoTitle,
    seoDescription: pkg.seoDescription,
  };
}

export function PackageForm({ pkg }: { pkg?: TravelPackage }) {
  const router = useRouter();
  const session = useSession();
  const actor = actorFrom(session);
  const data = useDemoData();
  const destinations = data.destinations.filter((d) => d.status !== "ARCHIVED");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [slugEdited, setSlugEdited] = useState(Boolean(pkg));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"cover" | "gallery">("cover");
  const [archiveOpen, setArchiveOpen] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    watch,
    formState: { isSubmitting },
  } = useForm<PackageInput>({
    defaultValues: pkg
      ? toValues(pkg)
      : emptyValues(destinations[0]?.id ?? ""),
  });

  const itineraryArray = useFieldArray<PackageInput, "itinerary">({ control, name: "itinerary" });

  const coverUrl = watch("coverUrl");
  const price = watch("pricePerPerson");
  const status = watch("status");

  const hasBookings = pkg ? data.bookings.some((b) => b.packageId === pkg.id) : false;

  const onSubmit = (values: PackageInput) => {
    const renumbered: PackageInput = {
      ...values,
      itinerary: values.itinerary.map((day, index) => ({ ...day, dayNumber: index + 1 })),
    };
    const parsed = packageSchema.safeParse(renumbered);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setErrors({});
    const result = store.savePackage(parsed.data, pkg?.id ?? null, actor);
    if (!result.ok) {
      if (result.error.toLowerCase().includes("slug")) {
        setErrors({ slug: "Slug is already taken" });
      }
      toast.error(result.error);
      return;
    }
    toast.success(pkg ? "Package updated" : "Package created");
    router.push("/admin/packages");
  };

  const moveDay = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= itineraryArray.fields.length) return;
    itineraryArray.swap(index, target);
  };

  const handleArchive = () => {
    if (!pkg) return;
    const result = store.archivePackage(pkg.id, actor);
    if (!result.ok) toast.error(result.error);
    else {
      toast.success("Package archived");
      router.push("/admin/packages");
    }
    setArchiveOpen(false);
  };

  return (
    <>
      <PageHeader
        title={pkg ? `Edit ${pkg.name}` : "New travel package"}
        description="Packages are bookable publicly once their status is Published and their destination is published."
        actions={
          pkg && pkg.status !== "ARCHIVED" ? (
            <Button type="button" variant="outline" size="sm" onClick={() => setArchiveOpen(true)}>
              <LuArchive className="size-4" aria-hidden /> Archive
            </Button>
          ) : null
        }
      />

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Basics</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pkg-name" className={labelClass}>Package name</Label>
                <Input
                  id="pkg-name"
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
                <Label htmlFor="pkg-slug" className={labelClass}>Slug</Label>
                <Input
                  id="pkg-slug"
                  className={inputClass}
                  aria-invalid={Boolean(errors.slug)}
                  {...register("slug", { onChange: () => setSlugEdited(true) })}
                />
                <ErrorText message={errors.slug} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="pkg-destination" className={labelClass}>Destination</Label>
                <select
                  id="pkg-destination"
                  className="h-10 w-full rounded-lg border border-input bg-white px-2.5 text-sm"
                  {...register("destinationId")}
                >
                  {destinations.map((destination) => (
                    <option key={destination.id} value={destination.id}>
                      {destination.name}
                    </option>
                  ))}
                </select>
                <ErrorText message={errors.destinationId} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="pkg-short" className={labelClass}>Short description</Label>
                <Textarea id="pkg-short" rows={2} className="bg-white" {...register("shortDescription")} />
                <ErrorText message={errors.shortDescription} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="pkg-desc" className={labelClass}>Full description</Label>
                <Textarea id="pkg-desc" rows={6} className="bg-white" {...register("description")} />
                <ErrorText message={errors.description} />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Cover & gallery</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_200px]">
              <div>
                <Label htmlFor="pkg-cover" className={labelClass}>Cover image URL</Label>
                <div className="flex gap-2">
                  <Input id="pkg-cover" className={inputClass} {...register("coverUrl")} />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-10 shrink-0"
                    onClick={() => {
                      setPickerTarget("cover");
                      setPickerOpen(true);
                    }}
                  >
                    <LuImage className="size-4" aria-hidden /> Library
                  </Button>
                </div>
                <ErrorText message={errors.coverUrl} />
              </div>
              <AppImage src={coverUrl} alt="Cover preview" className="aspect-[4/3] w-full rounded-xl" />
            </div>
            <div>
              <div className="flex items-center justify-between gap-3">
                <Label className={labelClass}>Gallery images</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPickerTarget("gallery");
                    setPickerOpen(true);
                  }}
                >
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
            <h3 className="font-heading text-xl font-semibold">Duration, capacity & price</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div>
                <Label htmlFor="pkg-days" className={labelClass}>Days</Label>
                <Input id="pkg-days" type="number" min={1} max={60} className={inputClass} {...register("durationDays", { valueAsNumber: true })} />
                <ErrorText message={errors.durationDays} />
              </div>
              <div>
                <Label htmlFor="pkg-nights" className={labelClass}>Nights</Label>
                <Input id="pkg-nights" type="number" min={0} max={59} className={inputClass} {...register("durationNights", { valueAsNumber: true })} />
                <ErrorText message={errors.durationNights} />
              </div>
              <div>
                <Label htmlFor="pkg-min" className={labelClass}>Min travelers</Label>
                <Input id="pkg-min" type="number" min={1} className={inputClass} {...register("minTravelers", { valueAsNumber: true })} />
                <ErrorText message={errors.minTravelers} />
              </div>
              <div>
                <Label htmlFor="pkg-max" className={labelClass}>Max travelers</Label>
                <Input id="pkg-max" type="number" min={1} className={inputClass} {...register("maxTravelers", { valueAsNumber: true })} />
                <ErrorText message={errors.maxTravelers} />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="pkg-price" className={labelClass}>Price / person (IDR)</Label>
                <Input
                  id="pkg-price"
                  type="number"
                  min={0}
                  step={1}
                  placeholder="Leave empty for on request"
                  className={inputClass}
                  aria-invalid={Boolean(errors.pricePerPerson)}
                  {...register("pricePerPerson", {
                    setValueAs: (value) => (value === "" || value == null ? null : Number(value)),
                  })}
                />
                <ErrorText message={errors.pricePerPerson} />
              </div>
            </div>
            <p className="text-xs text-muted-text">
              {price == null || Number.isNaN(price)
                ? "No price set — public cards show “Contact for pricing”."
                : `Public price: ${formatRupiah(Number(price))} per person. Existing bookings keep their snapshot.`}
            </p>
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-xl font-semibold">Itinerary</h3>
                <p className="text-sm text-muted-text">Days are renumbered automatically when you reorder.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => itineraryArray.append(newDay(itineraryArray.fields.length + 1))}
              >
                <LuPlus className="size-4" aria-hidden /> Add day
              </Button>
            </div>
            <ErrorText message={errors.itinerary} />
            <div className="space-y-3">
              {itineraryArray.fields.map((field, index) => (
                <div key={field.id} className="rounded-xl border border-outline p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold">
                      Day {index + 1}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <Button type="button" variant="ghost" size="icon-sm" disabled={index === 0} onClick={() => moveDay(index, -1)} aria-label={`Move day ${index + 1} up`}>
                        <LuArrowUp className="size-3.5" aria-hidden />
                      </Button>
                      <Button type="button" variant="ghost" size="icon-sm" disabled={index === itineraryArray.fields.length - 1} onClick={() => moveDay(index, 1)} aria-label={`Move day ${index + 1} down`}>
                        <LuArrowDown className="size-3.5" aria-hidden />
                      </Button>
                      <Button type="button" variant="ghost" size="icon-sm" onClick={() => itineraryArray.remove(index)} aria-label={`Remove day ${index + 1}`}>
                        <LuTrash2 className="size-3.5" aria-hidden />
                      </Button>
                    </div>
                  </div>
                  <Input
                    className={inputClass}
                    placeholder="Day title"
                    aria-label={`Day ${index + 1} title`}
                    {...register(`itinerary.${index}.title`)}
                  />
                  <Textarea
                    rows={2}
                    className="mt-2 bg-white"
                    placeholder="What happens on this day"
                    aria-label={`Day ${index + 1} description`}
                    {...register(`itinerary.${index}.description`)}
                  />
                </div>
              ))}
              {itineraryArray.fields.length === 0 ? (
                <p className="rounded-lg bg-cream px-3 py-2 text-xs text-muted-text">
                  No days yet. Add a day for each day of the trip.
                </p>
              ) : null}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-outline bg-white p-5">
              <h3 className="font-heading text-xl font-semibold">Included</h3>
              <Controller
                control={control}
                name="includedServices"
                render={({ field }) => (
                  <StringListField
                    values={field.value}
                    onChange={field.onChange}
                    placeholder="e.g. Airport transfers"
                    addLabel="Add"
                    emptyText="Nothing listed yet."
                  />
                )}
              />
            </div>
            <div className="space-y-3 rounded-2xl border border-outline bg-white p-5">
              <h3 className="font-heading text-xl font-semibold">Not included</h3>
              <Controller
                control={control}
                name="excludedServices"
                render={({ field }) => (
                  <StringListField
                    values={field.value}
                    onChange={field.onChange}
                    placeholder="e.g. Travel insurance"
                    addLabel="Add"
                    emptyText="Nothing listed yet."
                  />
                )}
              />
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Important information</h3>
            <Textarea rows={4} className="bg-white" aria-label="Important information" {...register("importantInformation")} />
            <ErrorText message={errors.importantInformation} />
          </section>
        </div>

        <aside className="space-y-6 xl:col-span-4">
          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Publication</h3>
            <div>
              <Label htmlFor="pkg-status" className={labelClass}>Status</Label>
              <select id="pkg-status" className="h-10 w-full rounded-lg border border-input bg-white px-2.5 text-sm" {...register("status")}>
                <option value="DRAFT">Draft — hidden from the public site</option>
                <option value="PUBLISHED">Published — visible and bookable</option>
                <option value="ARCHIVED">Archived — kept for history</option>
              </select>
              <ErrorText message={errors.status} />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl bg-cream px-3.5 py-3">
              <div>
                <Label htmlFor="pkg-featured" className="text-sm font-medium">Featured</Label>
                <p className="text-xs text-muted-text">Shown on the landing page</p>
              </div>
              <Controller
                control={control}
                name="isFeatured"
                render={({ field }) => (
                  <Switch id="pkg-featured" checked={field.value} onCheckedChange={field.onChange} />
                )}
              />
            </div>
            {status === "PUBLISHED" ? (
              <p className="text-xs text-muted-text">
                Publishing requires a cover image and all core fields. Travelers per booking must sit
                between min and max travelers.
              </p>
            ) : null}
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">SEO</h3>
            <div>
              <Label htmlFor="pkg-seo-title" className={labelClass}>SEO title</Label>
              <Input id="pkg-seo-title" className={inputClass} {...register("seoTitle")} />
            </div>
            <div>
              <Label htmlFor="pkg-seo-desc" className={labelClass}>SEO description</Label>
              <Textarea id="pkg-seo-desc" rows={3} className="bg-white" {...register("seoDescription")} />
            </div>
          </section>

          <div className="sticky bottom-4 flex gap-2 rounded-2xl border border-outline bg-white/95 p-3 shadow-sm backdrop-blur">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {pkg ? "Save changes" : "Create package"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push("/admin/packages")}>
              Cancel
            </Button>
          </div>
          {hasBookings ? (
            <p className="text-xs text-muted-text">
              This package has bookings, so it can only be archived — existing bookings keep their
              original price snapshot.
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
        title={`Archive ${pkg?.name ?? "package"}?`}
        description="Archived packages are hidden from the public website but kept for booking history."
        confirmLabel="Archive"
        onConfirm={handleArchive}
      />
    </>
  );
}
