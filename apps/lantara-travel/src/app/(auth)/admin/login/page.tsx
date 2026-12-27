"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LuArrowLeft, LuArrowRight, LuLockKeyhole } from "react-icons/lu";
import { toast } from "sonner";
import { AppImage } from "@/components/shared/app-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, ROLE_LABELS, useSession } from "@/lib/auth";
import { brand } from "@/lib/brand";
import { loginSchema, type LoginInput } from "@/lib/validation";

const demoAccounts = [
  { role: "ADMIN" as const, name: "Ayu Prameswari", email: "admin@jelajahindonesia.id", password: "admin123" },
  { role: "BOOKING_STAFF" as const, name: "Bagas Nugroho", email: "staff@jelajahindonesia.id", password: "staff123" },
  { role: "CONTENT_EDITOR" as const, name: "Citra Lestari", email: "editor@jelajahindonesia.id", password: "editor123" },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const session = useSession();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (session) router.replace("/admin/dashboard");
  }, [session, router]);

  const onSubmit = (values: LoginInput) => {
    const result = login(values.email, values.password);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError(null);
    toast.success(`Signed in as ${ROLE_LABELS[result.session.role]}`);
    router.replace("/admin/dashboard");
  };

  const fillAccount = (account: (typeof demoAccounts)[number]) => {
    setFormError(null);
    setValue("email", account.email, { shouldValidate: true });
    setValue("password", account.password, { shouldValidate: true });
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-cream lg:grid-cols-2">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden bg-forest lg:block">
        <AppImage
          src="https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=1600&q=80"
          alt="Raja Ampat limestone islands"
          className="absolute inset-0"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/55 to-forest/25" aria-hidden />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Link href="/" className="font-heading text-2xl font-semibold">
            {brand.name}
          </Link>
          <div className="max-w-md">
            <p className="font-heading text-4xl leading-tight font-semibold">
              Run the trips, the content and the requests from one place.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-white/75">
              Bookings, customers, destinations and website content — coordinated in one workspace.
            </p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex flex-col justify-center px-5 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-text hover:text-foreground"
          >
            <LuArrowLeft className="size-4" aria-hidden /> Back to website
          </Link>
          <div className="mt-6 flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <LuLockKeyhole className="size-5" aria-hidden />
          </div>
          <h1 className="mt-4 font-heading text-3xl font-semibold">Staff sign in</h1>
          <p className="mt-2 text-sm text-muted-text">
            Sign in to manage bookings, content and settings.
          </p>

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
            <div>
              <Label htmlFor="login-email" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Email
              </Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="username"
                placeholder="you@jelajahindonesia.id"
                className="h-12 bg-white text-[15px]"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "login-email-error" : undefined}
                {...register("email")}
              />
              {errors.email ? (
                <p id="login-email-error" role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="login-password" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Password
              </Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                className="h-12 bg-white text-[15px]"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "login-password-error" : undefined}
                {...register("password")}
              />
              {errors.password ? (
                <p id="login-password-error" role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            {formError ? (
              <p role="alert" className="rounded-lg bg-[#f9e4e1] px-3 py-2.5 text-sm font-medium text-[#8f1d14]">
                {formError}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 w-full rounded-full text-[15px] font-semibold"
            >
              Sign in <LuArrowRight className="size-4" aria-hidden />
            </Button>
          </form>

          <div className="mt-8 rounded-2xl border border-outline bg-white p-4">
            <p className="text-xs font-semibold tracking-wide text-muted-text uppercase">
              Demo accounts
            </p>
            <p className="mt-1 text-xs text-muted-text">
              Demo sign-in for this pitch workspace. Choose a role to fill the form.
            </p>
            <ul className="mt-3 space-y-2">
              {demoAccounts.map((account) => (
                <li key={account.email} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{ROLE_LABELS[account.role]}</p>
                    <p className="truncate font-mono text-[11px] text-muted-text">
                      {account.email} / {account.password}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0 rounded-full"
                    onClick={() => fillAccount(account)}
                  >
                    Use
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
