"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LuChevronLeft, LuChevronRight, LuSearch, LuX } from "react-icons/lu";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BOOKING_STATUS_LABELS, BOOKING_TRANSITIONS } from "@/lib/booking";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { useDemoData } from "@/lib/store";
import type { BookingStatus } from "@/lib/types";

const PAGE_SIZE = 8;

const selectClass =
  "h-9 rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20";

export default function AdminBookingsPage() {
  const data = useDemoData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [destinationId, setDestinationId] = useState("all");
  const [sort, setSort] = useState<"newest" | "travel-asc" | "total-desc">("newest");
  const [page, setPage] = useState(1);

  const customerById = useMemo(() => new Map(data.customers.map((c) => [c.id, c])), [data.customers]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = data.bookings.filter((booking) => {
      if (status !== "all" && booking.bookingStatus !== status) return false;
      if (destinationId !== "all" && booking.destinationId !== destinationId) return false;
      if (needle) {
        const customer = customerById.get(booking.customerId);
        const haystack = `${booking.reference} ${booking.destinationNameSnapshot} ${booking.packageNameSnapshot ?? ""} ${customer?.fullName ?? ""} ${customer?.email ?? ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
    const sorted = [...list];
    if (sort === "newest") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sort === "travel-asc") sorted.sort((a, b) => a.travelDate.localeCompare(b.travelDate));
    else sorted.sort((a, b) => (b.estimatedTotal ?? 0) - (a.estimatedTotal ?? 0));
    return sorted;
  }, [customerById, data.bookings, destinationId, query, sort, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilters = query !== "" || status !== "all" || destinationId !== "all" || sort !== "newest";

  const clearFilters = () => {
    setQuery("");
    setStatus("all");
    setDestinationId("all");
    setSort("newest");
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title="Bookings"
        description="Review requests, update their status and track manual payments."
      />

      <div className="rounded-2xl border border-outline bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <LuSearch
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-text"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search reference, customer, destination…"
              aria-label="Search bookings"
              className="h-9 bg-white pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as BookingStatus | "all");
              setPage(1);
            }}
            aria-label="Filter by booking status"
            className={selectClass}
          >
            <option value="all">All statuses</option>
            {(Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]).map((value) => (
              <option key={value} value={value}>
                {BOOKING_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
          <select
            value={destinationId}
            onChange={(event) => {
              setDestinationId(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by destination"
            className={selectClass}
          >
            <option value="all">All destinations</option>
            {data.destinations.map((destination) => (
              <option key={destination.id} value={destination.id}>
                {destination.name}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as typeof sort)}
            aria-label="Sort bookings"
            className={selectClass}
          >
            <option value="newest">Newest first</option>
            <option value="travel-asc">Travel date</option>
            <option value="total-desc">Highest total</option>
          </select>
          {hasFilters ? (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="rounded-full">
              <LuX className="size-4" aria-hidden /> Clear
            </Button>
          ) : null}
        </div>

        {pageItems.length === 0 ? (
          <div className="p-4 pt-8">
            <EmptyState
              icon={<LuSearch className="size-5" aria-hidden />}
              title={data.bookings.length === 0 ? "No bookings yet" : "No bookings match these filters"}
              description={
                data.bookings.length === 0
                  ? "Booking requests from the public website will appear here."
                  : "Try another keyword or clear the filters."
              }
              action={
                hasFilters ? (
                  <Button variant="outline" className="rounded-full" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <>
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Travel date</TableHead>
                  <TableHead className="text-right">Travelers</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Booking</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.map((booking) => {
                  const customer = customerById.get(booking.customerId);
                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="font-mono text-xs font-semibold whitespace-nowrap">
                        {booking.reference}
                      </TableCell>
                      <TableCell>
                        <p className="font-medium whitespace-nowrap">{customer?.fullName ?? "—"}</p>
                        <p className="text-xs text-muted-text">{customer?.email ?? ""}</p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{booking.destinationNameSnapshot}</TableCell>
                      <TableCell className="max-w-[180px] truncate text-muted-text">
                        {booking.packageNameSnapshot ?? "Destination inquiry"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(booking.travelDate)}</TableCell>
                      <TableCell className="text-right">{booking.travelerCount}</TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {booking.estimatedTotal != null ? formatRupiah(booking.estimatedTotal) : "On request"}
                      </TableCell>
                      <TableCell>
                        <BookingStatusBadge status={booking.bookingStatus} />
                      </TableCell>
                      <TableCell>
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap text-muted-text">
                        {formatDateTime(booking.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/admin/bookings/${booking.id}`}>View</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1 text-sm text-muted-text">
              <p>
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  <LuChevronLeft className="size-4" aria-hidden /> Previous
                </Button>
                <span className="px-1 text-xs">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                >
                  Next <LuChevronRight className="size-4" aria-hidden />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <p className="mt-4 text-xs text-muted-text">
        Allowed next steps:{" "}
        {Object.entries(BOOKING_TRANSITIONS)
          .filter(([, next]) => next.length > 0)
          .map(([from, next]) => `${BOOKING_STATUS_LABELS[from as BookingStatus]} → ${next.map((n) => BOOKING_STATUS_LABELS[n]).join(" / ")}`)
          .join(" · ")}
      </p>
    </>
  );
}
