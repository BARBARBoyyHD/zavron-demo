"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  LuCalendarCheck,
  LuCalendarClock,
  LuCircleCheckBig,
  LuClock,
  LuTrendingUp,
  LuUsers,
  LuWallet,
} from "react-icons/lu";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatDateTime, formatRupiah, formatRupiahCompact, pluralize, todayISO } from "@/lib/format";
import { useDemoData } from "@/lib/store";
import { cn } from "@/lib/utils";

type Range = "7d" | "30d" | "12m";

interface Bucket {
  key: string;
  label: string;
  count: number;
}

function buildBuckets(range: Range, createdDates: string[]): Bucket[] {
  const now = new Date();
  const buckets: Bucket[] = [];
  if (range === "12m") {
    for (let offset = 11; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      buckets.push({
        key,
        label: date.toLocaleDateString("en-GB", { month: "short" }),
        count: 0,
      });
    }
  } else {
    const days = range === "7d" ? 7 : 30;
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      buckets.push({
        key,
        label: range === "7d" ? date.toLocaleDateString("en-GB", { weekday: "short" }) : String(date.getDate()),
        count: 0,
      });
    }
  }
  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));
  for (const iso of createdDates) {
    const key = range === "12m" ? iso.slice(0, 7) : iso.slice(0, 10);
    const bucket = byKey.get(key);
    if (bucket) bucket.count += 1;
  }
  return buckets;
}

export default function DashboardPage() {
  const data = useDemoData();
  const [range, setRange] = useState<Range>("7d");
  const today = todayISO();
  const { bookings, customers, payments, destinations } = data;

  const customerName = useMemo(
    () => new Map(customers.map((c) => [c.id, c.fullName])),
    [customers],
  );
  const destinationName = useMemo(
    () => new Map(destinations.map((d) => [d.id, d.name])),
    [destinations],
  );

  const pending = bookings.filter((b) => b.bookingStatus === "PENDING").length;
  const confirmed = bookings.filter((b) => b.bookingStatus === "CONFIRMED").length;
  const paidRevenue = payments
    .filter((p) => p.status === "VALID")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const buckets = useMemo(
    () => buildBuckets(range, bookings.map((b) => b.createdAt)),
    [range, bookings],
  );
  const maxBucket = Math.max(1, ...buckets.map((b) => b.count));
  const rangeTotal = buckets.reduce((sum, b) => sum + b.count, 0);

  const popularity = useMemo(() => {
    const counts = new Map<string, number>();
    for (const booking of bookings) {
      counts.set(booking.destinationId, (counts.get(booking.destinationId) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([destinationId, count]) => ({
        destinationId,
        name: destinationName.get(destinationId) ?? "Unknown",
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [bookings, destinationName]);
  const maxPopularity = Math.max(1, ...popularity.map((item) => item.count));

  const recentBookings = useMemo(
    () => [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [bookings],
  );
  const upcoming = useMemo(
    () =>
      bookings
        .filter((b) => b.bookingStatus === "CONFIRMED" && b.travelDate >= today)
        .sort((a, b) => a.travelDate.localeCompare(b.travelDate))
        .slice(0, 5),
    [bookings, today],
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Live figures from booking requests, recorded payments and customer records."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total bookings" value={bookings.length} icon={LuCalendarCheck} />
        <StatCard label="Pending requests" value={pending} hint="Waiting for coordinator review" icon={LuClock} />
        <StatCard label="Confirmed bookings" value={confirmed} icon={LuCircleCheckBig} />
        <StatCard label="Total customers" value={customers.length} icon={LuUsers} />
        <StatCard
          label="Paid revenue"
          value={paidRevenue > 0 ? formatRupiahCompact(paidRevenue) : formatRupiah(0)}
          hint="Recorded payments only"
          icon={LuWallet}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Bookings over time */}
        <section className="rounded-2xl border border-outline bg-white p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-xl font-semibold">Bookings over time</h3>
              <p className="text-sm text-muted-text">
                {rangeTotal} {rangeTotal === 1 ? "request" : "requests"} in this period
              </p>
            </div>
            <div className="inline-flex rounded-full border border-outline p-1" role="group" aria-label="Time range">
              {(["7d", "30d", "12m"] as Range[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setRange(option)}
                  aria-pressed={range === option}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                    range === option
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-text hover:text-foreground",
                  )}
                >
                  {option === "7d" ? "7 days" : option === "30d" ? "30 days" : "12 months"}
                </button>
              ))}
            </div>
          </div>

          {bookings.length === 0 ? (
            <p className="mt-8 rounded-xl bg-cream px-4 py-8 text-center text-sm text-muted-text">
              No bookings recorded yet.
            </p>
          ) : (
            <div className="mt-6">
              <div className="flex h-44 items-end gap-1.5" role="img" aria-label={`Bookings in the last ${range}`}>
                {buckets.map((bucket, index) => (
                  <div key={bucket.key} className="flex h-full flex-1 flex-col justify-end">
                    <div
                      title={`${bucket.key}: ${pluralize(bucket.count, "booking")}`}
                      className={cn(
                        "w-full rounded-t-md bg-primary transition-colors",
                        bucket.count === 0 ? "bg-secondary" : "hover:bg-primary-hover",
                      )}
                      style={{ height: `${Math.max(4, (bucket.count / maxBucket) * 100)}%` }}
                    />
                    {range === "7d" || index % Math.ceil(buckets.length / 8) === 0 ? (
                      <span className="mt-2 truncate text-center text-[10px] text-muted-text">
                        {bucket.label}
                      </span>
                    ) : (
                      <span className="mt-2 text-center text-[10px] text-transparent select-none">·</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Destination popularity */}
        <section className="rounded-2xl border border-outline bg-white p-5 xl:col-span-5">
          <div className="flex items-center gap-2">
            <LuTrendingUp className="size-4 text-primary" aria-hidden />
            <h3 className="font-heading text-xl font-semibold">Destination popularity</h3>
          </div>
          <p className="mt-0.5 text-sm text-muted-text">Booking requests per destination</p>
          {popularity.length === 0 ? (
            <p className="mt-8 rounded-xl bg-cream px-4 py-8 text-center text-sm text-muted-text">
              No destination data yet.
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {popularity.map((item) => (
                <li key={item.destinationId}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-muted-text">
                      {item.count} {item.count === 1 ? "request" : "requests"}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.max(6, (item.count / maxPopularity) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent bookings */}
        <section className="rounded-2xl border border-outline bg-white xl:col-span-8">
          <div className="flex items-center justify-between gap-3 border-b border-outline px-5 py-4">
            <h3 className="font-heading text-xl font-semibold">Recent bookings</h3>
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <Link href="/admin/bookings">View all</Link>
            </Button>
          </div>
          {recentBookings.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<LuCalendarCheck className="size-5" aria-hidden />}
                title="No bookings yet"
                description="New requests from the public booking form will show up here."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Reference</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Travel date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 text-right">View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentBookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="pl-5 font-mono text-xs font-semibold">{booking.reference}</TableCell>
                    <TableCell>{customerName.get(booking.customerId) ?? "—"}</TableCell>
                    <TableCell>{destinationName.get(booking.destinationId) ?? booking.destinationNameSnapshot}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatDate(booking.travelDate)}</TableCell>
                    <TableCell>
                      <BookingStatusBadge status={booking.bookingStatus} />
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/bookings/${booking.id}`}>View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>

        {/* Upcoming trips */}
        <section className="rounded-2xl border border-outline bg-white xl:col-span-4">
          <div className="border-b border-outline px-5 py-4">
            <h3 className="font-heading text-xl font-semibold">Upcoming trips</h3>
            <p className="text-sm text-muted-text">Confirmed bookings with upcoming travel dates</p>
          </div>
          {upcoming.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<LuCalendarClock className="size-5" aria-hidden />}
                title="No upcoming trips"
                description="Confirmed bookings with future travel dates will appear here."
              />
            </div>
          ) : (
            <ul className="divide-y divide-outline">
              {upcoming.map((booking) => (
                <li key={booking.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {customerName.get(booking.customerId) ?? "—"}
                    </p>
                    <p className="truncate text-xs text-muted-text">
                      {booking.destinationNameSnapshot} · {pluralize(booking.travelerCount, "traveler")}
                    </p>
                    <p className="mt-1 text-xs font-medium text-primary">{formatDate(booking.travelDate)}</p>
                  </div>
                  <Button asChild variant="ghost" size="sm" className="shrink-0">
                    <Link href={`/admin/bookings/${booking.id}`}>{booking.reference}</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="mt-6 text-xs text-muted-text">
        Last updated {formatDateTime(bookings[0]?.updatedAt ?? new Date().toISOString())}. Paid
        revenue sums recorded payments only — booking estimates are never counted.
      </p>
    </>
  );
}
