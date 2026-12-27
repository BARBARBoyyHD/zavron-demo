"use client";

import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { LuEye, LuImage, LuPlus, LuRotateCcw, LuSave, LuSend, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { MediaPickerDialog } from "@/components/admin/media-picker-dialog";
import { OrderedPicker } from "@/components/admin/ordered-picker";
import { PageHeader } from "@/components/admin/page-header";
import { AppImage } from "@/components/shared/app-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { actorFrom, useSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { HomepageContent } from "@/lib/types";
import { homepageSchema, validationErrors, type HomepageInput } from "@/lib/validation";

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

function toValues(content: HomepageContent): HomepageInput {
  return {
    hero: { ...content.hero },
    about: { ...content.about },
    featuredDestinationIds: [...content.featuredDestinationIds],
    featuredPackageIds: [...content.featuredPackageIds],
    footer: {
      email: content.footer.email,
      whatsapp: content.footer.whatsapp,
      address: content.footer.address,
      socialLinks: content.footer.socialLinks.map((link) => ({ ...link })),
    },
  };
}

export default function HomepageContentPage() {
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);
  const { homepage, destinations, packages } = data;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewOpen, setPreviewOpen] = useState(false);
  const [picker, setPicker] = useState<"hero" | "about" | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
    formState: { isDirty },
  } = useForm<HomepageInput>({ defaultValues: toValues(homepage.draft) });

  const socialArray = useFieldArray<HomepageInput, "footer.socialLinks">({ control, name: "footer.socialLinks" });
  const watched = watch();

  const draftDiffers =
    JSON.stringify(toValues(homepage.draft)) !== JSON.stringify(toValues(homepage.published));

  const validate = (values: HomepageInput): HomepageInput | null => {
    const parsed = homepageSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      toast.error("Please fix the highlighted fields.");
      return null;
    }
    setErrors({});
    return parsed.data;
  };

  const saveDraft = (values: HomepageInput) => {
    const parsed = validate(values);
    if (!parsed) return;
    const result = store.saveHomepageDraft(parsed, actor);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    reset(parsed);
    toast.success("Draft saved. The public site still shows the published version.");
  };

  const openPublish = (values: HomepageInput) => {
    const parsed = validate(values);
    if (!parsed) return;
    const saveResult = store.saveHomepageDraft(parsed, actor);
    if (!saveResult.ok) {
      toast.error(saveResult.error);
      return;
    }
    reset(parsed);
    setPublishOpen(true);
  };

  const confirmPublish = () => {
    const result = store.publishHomepage(actor);
    if (!result.ok) toast.error(result.error);
    else toast.success("Homepage published — the public site now shows this content");
    setPublishOpen(false);
  };

  const discardDraft = () => {
    const result = store.discardHomepageDraft(actor);
    if (!result.ok) toast.error(result.error);
    else {
      reset(toValues(homepage.published));
      toast.success("Draft discarded");
    }
    setDiscardOpen(false);
  };

  const destinationOptions = destinations.map((d) => ({
    id: d.id,
    label: `${d.name} (${d.status.toLowerCase()})`,
  }));
  const packageOptions = packages.map((p) => ({ id: p.id, label: `${p.name} (${p.status.toLowerCase()})` }));

  return (
    <>
      <PageHeader
        title="Homepage content"
        description="Edit the landing page hero, featured content, about section and footer. Drafts stay private until published."
        actions={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setPreviewOpen((open) => !open)}>
              <LuEye className="size-4" aria-hidden /> {previewOpen ? "Hide preview" : "Preview"}
            </Button>
            {draftDiffers ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setDiscardOpen(true)}>
                <LuRotateCcw className="size-4" aria-hidden /> Discard draft
              </Button>
            ) : null}
            <Button type="button" variant="outline" size="sm" onClick={handleSubmit(saveDraft)}>
              <LuSave className="size-4" aria-hidden /> Save draft
            </Button>
            <Button type="button" size="sm" onClick={handleSubmit(openPublish)}>
              <LuSend className="size-4" aria-hidden /> Publish
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-text">
        <span>Draft updated: {formatDateTime(homepage.draft.updatedAt)}</span>
        <span>Published: {homepage.published.publishedAt ? formatDateTime(homepage.published.publishedAt) : "Never"}</span>
        <span className={draftDiffers ? "font-semibold text-[#7a5313]" : ""}>
          {draftDiffers ? "Unpublished changes exist" : "Draft matches the published site"}
        </span>
      </div>

      {previewOpen ? (
        <section className="mb-6 overflow-hidden rounded-2xl border border-outline bg-white">
          <div className="border-b border-outline px-5 py-3 text-sm font-semibold">Live preview (unsaved draft)</div>
          <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-forest p-6 text-center">
            <AppImage src={watched.hero?.backgroundImageUrl} alt="" className="absolute inset-0" />
            <div className="absolute inset-0 bg-forest/55" aria-hidden />
            <div className="relative max-w-2xl text-white">
              <p className="font-heading text-3xl leading-tight font-semibold whitespace-pre-line">
                {watched.hero?.headline || "Headline"}
              </p>
              <p className="mt-3 text-sm text-white/85">{watched.hero?.supportingText}</p>
              <span className="mt-5 inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-primary">
                {watched.hero?.ctaLabel || "CTA"}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-[200px_1fr] sm:items-center">
            <AppImage src={watched.about?.imageUrl} alt="" className="aspect-[4/3] w-full rounded-xl" />
            <div>
              <p className="font-heading text-2xl font-semibold">{watched.about?.heading}</p>
              <p className="mt-2 line-clamp-4 text-sm text-muted-text">{watched.about?.description}</p>
            </div>
          </div>
        </section>
      ) : null}

      <form className="grid grid-cols-1 gap-6 xl:grid-cols-12" onSubmit={handleSubmit(saveDraft)} noValidate>
        <div className="space-y-6 xl:col-span-8">
          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Hero</h3>
            <div>
              <Label htmlFor="hero-headline" className={labelClass}>Headline</Label>
              <Textarea id="hero-headline" rows={2} className="bg-white" {...register("hero.headline")} />
              <ErrorText message={errors.hero} />
            </div>
            <div>
              <Label htmlFor="hero-support" className={labelClass}>Supporting text</Label>
              <Textarea id="hero-support" rows={2} className="bg-white" {...register("hero.supportingText")} />
            </div>
            <div>
              <Label htmlFor="hero-bg" className={labelClass}>Background image</Label>
              <div className="flex gap-2">
                <Input id="hero-bg" className={inputClass} {...register("hero.backgroundImageUrl")} />
                <Button type="button" variant="outline" size="sm" className="h-10 shrink-0" onClick={() => setPicker("hero")}>
                  <LuImage className="size-4" aria-hidden /> Library
                </Button>
              </div>
              <AppImage src={watched.hero?.backgroundImageUrl} alt="" className="mt-3 aspect-[16/6] w-full rounded-xl" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="hero-cta-label" className={labelClass}>Primary button label</Label>
                <Input id="hero-cta-label" className={inputClass} {...register("hero.ctaLabel")} />
              </div>
              <div>
                <Label htmlFor="hero-cta-href" className={labelClass}>Primary button link</Label>
                <Input id="hero-cta-href" className={inputClass} placeholder="/destinations" {...register("hero.ctaHref")} />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">About section</h3>
            <div>
              <Label htmlFor="about-heading" className={labelClass}>Heading</Label>
              <Input id="about-heading" className={inputClass} {...register("about.heading")} />
            </div>
            <div>
              <Label htmlFor="about-desc" className={labelClass}>Description</Label>
              <Textarea id="about-desc" rows={5} className="bg-white" {...register("about.description")} />
              <p className="mt-1.5 text-xs text-muted-text">Separate paragraphs with a blank line.</p>
              <ErrorText message={errors.about} />
            </div>
            <div>
              <Label htmlFor="about-image" className={labelClass}>Image</Label>
              <div className="flex gap-2">
                <Input id="about-image" className={inputClass} {...register("about.imageUrl")} />
                <Button type="button" variant="outline" size="sm" className="h-10 shrink-0" onClick={() => setPicker("about")}>
                  <LuImage className="size-4" aria-hidden /> Library
                </Button>
              </div>
              <AppImage src={watched.about?.imageUrl} alt="" className="mt-3 aspect-[4/3] w-52 rounded-xl" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="about-cta-label" className={labelClass}>Button label</Label>
                <Input id="about-cta-label" className={inputClass} {...register("about.ctaLabel")} />
              </div>
              <div>
                <Label htmlFor="about-cta-href" className={labelClass}>Button link</Label>
                <Input id="about-cta-href" className={inputClass} placeholder="/booking" {...register("about.ctaHref")} />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Footer & contact</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="footer-email" className={labelClass}>Email</Label>
                <Input id="footer-email" type="email" className={inputClass} {...register("footer.email")} />
                <ErrorText message={errors.footer} />
              </div>
              <div>
                <Label htmlFor="footer-wa" className={labelClass}>WhatsApp number</Label>
                <Input id="footer-wa" className={inputClass} {...register("footer.whatsapp")} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="footer-address" className={labelClass}>Address</Label>
                <Input id="footer-address" className={inputClass} {...register("footer.address")} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between gap-3">
                <Label className={labelClass}>Social links</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => socialArray.append({ label: "", url: "" })}
                >
                  <LuPlus className="size-4" aria-hidden /> Add link
                </Button>
              </div>
              <div className="mt-2 space-y-2">
                {socialArray.fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <Input className={inputClass} placeholder="Label" aria-label={`Social label ${index + 1}`} {...register(`footer.socialLinks.${index}.label`)} />
                    <Input className={inputClass} placeholder="https://…" aria-label={`Social URL ${index + 1}`} {...register(`footer.socialLinks.${index}.url`)} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => socialArray.remove(index)} aria-label="Remove link">
                      <LuTrash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                ))}
                {socialArray.fields.length === 0 ? (
                  <p className="rounded-lg bg-cream px-3 py-2 text-xs text-muted-text">
                    No social links — empty links are never rendered on the public site.
                  </p>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-6 xl:col-span-4">
          <section className="space-y-5 rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Featured content</h3>
            <Controller
              control={control}
              name="featuredDestinationIds"
              render={({ field }) => (
                <OrderedPicker
                  label="Featured destinations"
                  options={destinationOptions}
                  selectedIds={field.value}
                  onChange={(ids) => setValue("featuredDestinationIds", ids, { shouldDirty: true })}
                />
              )}
            />
            <Controller
              control={control}
              name="featuredPackageIds"
              render={({ field }) => (
                <OrderedPicker
                  label="Featured packages"
                  options={packageOptions}
                  selectedIds={field.value}
                  onChange={(ids) => setValue("featuredPackageIds", ids, { shouldDirty: true })}
                />
              )}
            />
            <p className="text-xs text-muted-text">
              Only published destinations and packages are shown publicly, in this order.
            </p>
          </section>

          <div className="sticky bottom-4 flex flex-wrap gap-2 rounded-2xl border border-outline bg-white/95 p-3 shadow-sm backdrop-blur">
            <Button type="button" variant="outline" onClick={handleSubmit(saveDraft)} className="flex-1">
              Save draft
            </Button>
            <Button type="button" onClick={handleSubmit(openPublish)} className="flex-1">
              Publish
            </Button>
          </div>
          {isDirty ? (
            <p className="text-xs text-muted-text">You have unsaved edits on this form.</p>
          ) : null}
        </aside>
      </form>

      <MediaPickerDialog
        open={picker !== null}
        onOpenChange={(open) => {
          if (!open) setPicker(null);
        }}
        onSelect={(url) => {
          if (picker === "hero") setValue("hero.backgroundImageUrl", url, { shouldDirty: true });
          if (picker === "about") setValue("about.imageUrl", url, { shouldDirty: true });
        }}
      />

      <ConfirmDialog
        open={publishOpen}
        onOpenChange={setPublishOpen}
        title="Publish homepage content?"
        description="The draft has been saved and will replace the live homepage content immediately."
        confirmLabel="Publish"
        onConfirm={confirmPublish}
      />

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title="Discard unpublished changes?"
        description="The draft will be replaced by the currently published homepage content."
        confirmLabel="Discard draft"
        destructive
        onConfirm={discardDraft}
      />
    </>
  );
}
