"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { LuPlus, LuRotateCcw, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { actorFrom, useSession } from "@/lib/auth";
import { store, useDemoData } from "@/lib/store";
import {
  settingsSchema,
  validationErrors,
  type SettingsInput,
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

function SwitchRow({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-cream px-3.5 py-3">
      <div>
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <p className="text-xs text-muted-text">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default function AdminSettingsPage() {
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetOpen, setResetOpen] = useState(false);
  const isAdmin = session?.role === "ADMIN";

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isDirty, isSubmitting },
  } = useForm<SettingsInput>({ defaultValues: { ...data.settings } });

  const socialArray = useFieldArray<SettingsInput, "socialLinks">({ control, name: "socialLinks" });

  const onSubmit = (values: SettingsInput) => {
    const parsed = settingsSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setErrors({});
    const result = store.saveSettings(parsed.data, actor);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    reset(parsed.data);
    toast.success("Settings saved — the public site now uses these values");
  };

  const confirmReset = () => {
    store.resetDemo(actor);
    setResetOpen(false);
    toast.success("Demo data restored to the seeded state");
    router.push("/admin/dashboard");
  };

  return (
    <>
      <PageHeader
        title="Settings"
        description="Brand, contact, booking and SEO defaults used across the public website."
        actions={
          <Button type="button" size="sm" onClick={handleSubmit(onSubmit)} disabled={isSubmitting || !isDirty}>
            Save settings
          </Button>
        }
      />

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
          <h3 className="font-heading text-xl font-semibold">General</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="set-brand" className={labelClass}>Brand name</Label>
              <Input id="set-brand" className={inputClass} aria-invalid={Boolean(errors.brandName)} {...register("brandName")} />
              <ErrorText message={errors.brandName} />
            </div>
            <div>
              <Label htmlFor="set-tz" className={labelClass}>Time zone</Label>
              <Input id="set-tz" className={inputClass} {...register("timeZone")} />
              <ErrorText message={errors.timeZone} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="set-tagline" className={labelClass}>Tagline</Label>
              <Input id="set-tagline" className={inputClass} {...register("tagline")} />
              <ErrorText message={errors.tagline} />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
          <h3 className="font-heading text-xl font-semibold">Contact</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="set-email" className={labelClass}>Contact email</Label>
              <Input id="set-email" type="email" className={inputClass} aria-invalid={Boolean(errors.contactEmail)} {...register("contactEmail")} />
              <ErrorText message={errors.contactEmail} />
            </div>
            <div>
              <Label htmlFor="set-wa" className={labelClass}>WhatsApp number</Label>
              <Input id="set-wa" className={inputClass} aria-invalid={Boolean(errors.whatsapp)} {...register("whatsapp")} />
              <ErrorText message={errors.whatsapp} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="set-address" className={labelClass}>Office address</Label>
              <Input id="set-address" className={inputClass} {...register("address")} />
              <ErrorText message={errors.address} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <Label className={labelClass}>Social links</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => socialArray.append({ label: "", url: "" })}>
                <LuPlus className="size-4" aria-hidden /> Add link
              </Button>
            </div>
            <div className="mt-2 space-y-2">
              {socialArray.fields.map((field, index) => (
                <div key={field.id} className="flex gap-2">
                  <Input className={inputClass} placeholder="Label" aria-label={`Social label ${index + 1}`} {...register(`socialLinks.${index}.label`)} />
                  <Input className={inputClass} placeholder="https://…" aria-label={`Social URL ${index + 1}`} {...register(`socialLinks.${index}.url`)} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => socialArray.remove(index)} aria-label="Remove link">
                    <LuTrash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              ))}
              {socialArray.fields.length === 0 ? (
                <p className="rounded-lg bg-cream px-3 py-2 text-xs text-muted-text">
                  No social links configured — empty links are not rendered publicly.
                </p>
              ) : null}
              {errors.socialLinks ? <ErrorText message={errors.socialLinks} /> : null}
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
          <h3 className="font-heading text-xl font-semibold">Booking</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="set-notify-email" className={labelClass}>Booking notification email</Label>
              <Input id="set-notify-email" type="email" className={inputClass} aria-invalid={Boolean(errors.bookingNotificationEmail)} {...register("bookingNotificationEmail")} />
              <ErrorText message={errors.bookingNotificationEmail} />
            </div>
            <div>
              <Label htmlFor="set-advance" className={labelClass}>Minimum advance booking (days)</Label>
              <Input id="set-advance" type="number" min={0} max={365} className={inputClass} {...register("minAdvanceBookingDays", { valueAsNumber: true })} />
              <ErrorText message={errors.minAdvanceBookingDays} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="set-instructions" className={labelClass}>Default booking instructions</Label>
              <Textarea id="set-instructions" rows={3} className="bg-white" {...register("bookingInstructions")} />
              <p className="mt-1.5 text-xs text-muted-text">Shown under the submit button on the booking form.</p>
            </div>
          </div>
          <Controller
            control={control}
            name="bookingRequestsEnabled"
            render={({ field }) => (
              <SwitchRow
                id="set-requests-enabled"
                label="Accept booking requests"
                hint="When off, the public booking form is paused with a notice."
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </section>

        <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
          <h3 className="font-heading text-xl font-semibold">SEO</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="set-seo-title" className={labelClass}>Default title</Label>
              <Input id="set-seo-title" className={inputClass} {...register("seoTitle")} />
              <ErrorText message={errors.seoTitle} />
            </div>
            <div>
              <Label htmlFor="set-seo-desc" className={labelClass}>Default description</Label>
              <Textarea id="set-seo-desc" rows={2} className="bg-white" {...register("seoDescription")} />
              <ErrorText message={errors.seoDescription} />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-outline bg-white p-5">
          <h3 className="font-heading text-xl font-semibold">Notifications</h3>
          <Controller
            control={control}
            name="emailNotificationsEnabled"
            render={({ field }) => (
              <SwitchRow
                id="set-email-enabled"
                label="Email notifications"
                hint="Demo workspace: no emails are sent from the browser. Kept as a configuration field."
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <div>
            <Label htmlFor="set-staff-email" className={labelClass}>Staff notification recipient</Label>
            <Input id="set-staff-email" type="email" className={inputClass} aria-invalid={Boolean(errors.staffNotificationRecipient)} {...register("staffNotificationRecipient")} />
            <ErrorText message={errors.staffNotificationRecipient} />
          </div>
        </section>

        <div className="sticky bottom-4 flex gap-2 rounded-2xl border border-outline bg-white/95 p-3 shadow-sm backdrop-blur">
          <Button type="submit" disabled={isSubmitting || !isDirty} className="flex-1">
            Save settings
          </Button>
          <Button type="button" variant="outline" onClick={() => reset({ ...data.settings })} disabled={!isDirty}>
            Undo changes
          </Button>
        </div>
      </form>

      {isAdmin ? (
        <section className="mt-8 rounded-2xl border border-destructive/30 bg-white p-5">
          <h3 className="flex items-center gap-2 font-heading text-xl font-semibold text-destructive">
            <LuRotateCcw className="size-5" aria-hidden /> Reset demo data
          </h3>
          <p className="mt-2 max-w-2xl text-sm text-muted-text">
            Restores every destination, package, booking, customer, page, media item, user and setting
            to the original seeded example data. Changes made during the demo will be lost.
          </p>
          <Button type="button" variant="outline" className="mt-4 text-destructive" onClick={() => setResetOpen(true)}>
            Reset demo data
          </Button>
        </section>
      ) : null}

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset all demo data?"
        description="All bookings, edits and content changes made in this browser will be replaced by the seed data."
        confirmLabel="Reset everything"
        destructive
        onConfirm={confirmReset}
      />
    </>
  );
}
