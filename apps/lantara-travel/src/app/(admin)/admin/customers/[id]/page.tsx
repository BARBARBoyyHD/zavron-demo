"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { LuArrowLeft, LuMail, LuMessageCircle, LuUser } from "react-icons/lu";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { actorFrom, useSession } from "@/lib/auth";
import { formatDate, formatRupiah, whatsappDigits } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import { customerSchema, type CustomerInput } from "@/lib/validation";

export default function AdminCustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);

  const customer = data.customers.find((c) => c.id === params.id);
  const bookings = useMemo(
    () =>
      customer
        ? data.bookings
            .filter((b) => b.customerId === customer.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    [customer, data.bookings],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer
      ? { fullName: customer.fullName, email: customer.email, phone: customer.phone }
      : { fullName: "", email: "", phone: "" },
  });

  if (!customer) {
    return (
      <EmptyState
        icon={<LuUser className="size-5" aria-hidden />}
        title="Customer not found"
        description="This customer record does not exist in the current demo data."
        action={
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/admin/customers">Back to customers</Link>
          </Button>
        }
      />
    );
  }

  const onSubmit = (values: CustomerInput) => {
    const result = store.updateCustomer(customer.id, values, actor);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Customer details updated");
  };

  return (
    <>
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-1.5 text-sm text-muted-text hover:text-foreground"
      >
        <LuArrowLeft className="size-4" aria-hidden /> All customers
      </Link>

      <div className="mt-4">
        <PageHeader
          title={customer.fullName}
          description={`Customer since ${formatDate(customer.createdAt)}`}
          actions={
            <>
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <a href={`mailto:${customer.email}`}>
                  <LuMail className="size-4" aria-hidden /> Email
                </a>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <a
                  href={`https://wa.me/${whatsappDigits(customer.phone)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <LuMessageCircle className="size-4" aria-hidden /> WhatsApp
                </a>
              </Button>
            </>
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-outline bg-white p-5 lg:col-span-5">
          <h3 className="font-heading text-xl font-semibold">Contact details</h3>
          <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="customer-name" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Full name
              </Label>
              <Input
                id="customer-name"
                className="h-10 bg-white"
                aria-invalid={Boolean(errors.fullName)}
                {...register("fullName")}
              />
              {errors.fullName ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.fullName.message}
                </p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="customer-email" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Email
              </Label>
              <Input
                id="customer-email"
                type="email"
                className="h-10 bg-white"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
              {errors.email ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="customer-phone" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                WhatsApp number
              </Label>
              <Input
                id="customer-phone"
                type="tel"
                className="h-10 bg-white"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
              {errors.phone ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.phone.message}
                </p>
              ) : null}
              <p className="mt-1.5 text-xs text-muted-text">
                Numbers are normalized to +62 form where possible.
              </p>
            </div>
            <Button type="submit" disabled={!isDirty}>
              Save changes
            </Button>
          </form>
        </section>

        <section className="rounded-2xl border border-outline bg-white lg:col-span-7">
          <div className="border-b border-outline px-5 py-4">
            <h3 className="font-heading text-xl font-semibold">Booking history</h3>
            <p className="text-sm text-muted-text">
              {bookings.length} {bookings.length === 1 ? "booking" : "bookings"} on record
            </p>
          </div>
          {bookings.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<LuUser className="size-5" aria-hidden />}
                title="No bookings yet"
                description="This customer has not submitted a booking request."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Reference</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Travel date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="pl-5">
                      <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="font-mono text-xs font-semibold text-primary hover:underline"
                      >
                        {booking.reference}
                      </Link>
                    </TableCell>
                    <TableCell>{booking.destinationNameSnapshot}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatDate(booking.travelDate)}</TableCell>
                    <TableCell>
                      <BookingStatusBadge status={booking.bookingStatus} />
                    </TableCell>
                    <TableCell className="pr-5 text-right whitespace-nowrap">
                      {booking.estimatedTotal != null ? formatRupiah(booking.estimatedTotal) : "On request"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>
      </div>
    </>
  );
}
