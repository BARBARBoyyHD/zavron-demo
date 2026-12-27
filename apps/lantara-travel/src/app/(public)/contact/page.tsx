"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { LuCheck, LuClock, LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { toast } from "sonner";
import { PageIntro } from "@/components/shared/page-intro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { whatsappDigits } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import { contactSchema, type ContactInput } from "@/lib/validation";

const fieldClass = "h-12 bg-white text-[15px]";

export default function ContactPage() {
  const data = useDemoData();
  const { settings } = data;
  const intro = data.contentPages.find((p) => p.slug === "contact" && p.status === "PUBLISHED");
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = (values: ContactInput) => {
    const result = store.createInquiry(values);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setSent(true);
    reset();
    toast.success("Message sent. Our team will reply within one working day.");
  };

  return (
    <div className="pb-20">
      <PageIntro
        title="Contact"
        description={
          intro?.content ??
          "Questions about a destination, a package or an upcoming trip? Our coordination team is based in Jakarta."
        }
      />

      <section className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 px-5 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {sent ? (
            <div className="rounded-2xl border border-outline bg-white p-8 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#e0f0e7] text-success">
                <LuCheck className="size-6" aria-hidden />
              </div>
              <h2 className="mt-4 font-heading text-2xl font-semibold">Message received</h2>
              <p className="mt-2 text-[15px] text-muted-text">
                Thank you for reaching out. Our team will reply within one working day.
              </p>
              <Button
                variant="outline"
                className="mt-6 h-11 rounded-full px-6"
                onClick={() => setSent(false)}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5 rounded-2xl border border-outline bg-white p-5 sm:p-6"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="contact-name" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                    Name
                  </Label>
                  <Input
                    id="contact-name"
                    autoComplete="name"
                    className={fieldClass}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    {...register("name")}
                  />
                  {errors.name ? (
                    <p id="contact-name-error" role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                      {errors.name.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="contact-email" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                    Email
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    className={fieldClass}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    {...register("email")}
                  />
                  {errors.email ? (
                    <p id="contact-email-error" role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                      {errors.email.message}
                    </p>
                  ) : null}
                </div>
              </div>
              <div>
                <Label htmlFor="contact-subject" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                  Subject
                </Label>
                <Input
                  id="contact-subject"
                  className={fieldClass}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                  {...register("subject")}
                />
                {errors.subject ? (
                  <p id="contact-subject-error" role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                    {errors.subject.message}
                  </p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="contact-message" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                  Message
                </Label>
                <Textarea
                  id="contact-message"
                  rows={6}
                  className="bg-white text-[15px]"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "contact-message-error" : undefined}
                  {...register("message")}
                />
                {errors.message ? (
                  <p id="contact-message-error" role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                    {errors.message.message}
                  </p>
                ) : null}
              </div>
              <Button type="submit" disabled={isSubmitting} className="h-12 rounded-full px-7 text-[15px] font-semibold">
                {isSubmitting ? "Sending…" : "Send message"}
              </Button>
            </form>
          )}
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-outline bg-white p-6">
            <h2 className="font-heading text-2xl font-semibold">Coordination team</h2>
            <ul className="mt-5 space-y-4 text-[15px]">
              <li className="flex items-start gap-3">
                <LuMail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-text uppercase">Email</p>
                  <a href={`mailto:${settings.contactEmail}`} className="font-medium hover:underline">
                    {settings.contactEmail}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <LuPhone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-text uppercase">WhatsApp</p>
                  <a
                    href={`https://wa.me/${whatsappDigits(settings.whatsapp)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium hover:underline"
                  >
                    {settings.whatsapp}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <LuMapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-text uppercase">Office</p>
                  <p className="font-medium">{settings.address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <LuClock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-text uppercase">Response time</p>
                  <p className="font-medium">Within one working day</p>
                </div>
              </li>
            </ul>
          </div>
          {settings.socialLinks.length > 0 ? (
            <div className="rounded-2xl border border-outline bg-white p-6">
              <p className="text-xs font-semibold tracking-wide text-muted-text uppercase">Follow</p>
              <div className="mt-3 flex flex-wrap gap-4 text-[15px] font-medium text-primary">
                {settings.socialLinks.map((social) => (
                  <a key={social.url} href={social.url} target="_blank" rel="noreferrer" className="hover:underline">
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </section>
    </div>
  );
}
