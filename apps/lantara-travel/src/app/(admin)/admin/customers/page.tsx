"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LuSearch, LuUsers } from "react-icons/lu";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/shared/empty-state";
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
import { formatDate } from "@/lib/format";
import { useDemoData } from "@/lib/store";

export default function AdminCustomersPage() {
  const data = useDemoData();
  const [query, setQuery] = useState("");

  const bookingCount = useMemo(() => {
    const counts = new Map<string, number>();
    for (const booking of data.bookings) {
      counts.set(booking.customerId, (counts.get(booking.customerId) ?? 0) + 1);
    }
    return counts;
  }, [data.bookings]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...data.customers]
      .filter((customer) =>
        !needle
          ? true
          : `${customer.fullName} ${customer.email} ${customer.phone}`.toLowerCase().includes(needle),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [data.customers, query]);

  return (
    <>
      <PageHeader
        title="Customers"
        description="People who have submitted booking requests. Contact details are only visible to staff."
      />

      <div className="rounded-2xl border border-outline bg-white p-4">
        <div className="relative max-w-md">
          <LuSearch
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-text"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email or phone"
            aria-label="Search customers"
            className="h-9 bg-white pl-9"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="p-4 pt-8">
            <EmptyState
              icon={<LuUsers className="size-5" aria-hidden />}
              title={data.customers.length === 0 ? "No customers yet" : "No customers match your search"}
              description={
                data.customers.length === 0
                  ? "Customers are created automatically when a booking request is submitted."
                  : "Try a different name, email or phone number."
              }
            />
          </div>
        ) : (
          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead className="text-right">Bookings</TableHead>
                <TableHead>Created</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium whitespace-nowrap">{customer.fullName}</TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell className="whitespace-nowrap">{customer.phone}</TableCell>
                  <TableCell className="text-right">{bookingCount.get(customer.id) ?? 0}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap text-muted-text">
                    {formatDate(customer.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/admin/customers/${customer.id}`}>View</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </>
  );
}
