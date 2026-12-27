"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LuExternalLink, LuMapPin, LuPlus, LuSearch } from "react-icons/lu";
import { PageHeader } from "@/components/admin/page-header";
import { AppImage } from "@/components/shared/app-image";
import { EmptyState } from "@/components/shared/empty-state";
import { PublishStatusBadge } from "@/components/shared/status-badge";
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

export default function AdminDestinationsPage() {
  const data = useDemoData();
  const [query, setQuery] = useState("");

  const packageCount = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pkg of data.packages) {
      counts.set(pkg.destinationId, (counts.get(pkg.destinationId) ?? 0) + 1);
    }
    return counts;
  }, [data.packages]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.destinations.filter((destination) =>
      !needle ? true : `${destination.name} ${destination.region} ${destination.slug}`.toLowerCase().includes(needle),
    );
  }, [data.destinations, query]);

  return (
    <>
      <PageHeader
        title="Destinations"
        description="Manage the destinations shown on the public website."
        actions={
          <Button asChild size="sm" className="rounded-full px-4">
            <Link href="/admin/destinations/new">
              <LuPlus className="size-4" aria-hidden /> New destination
            </Link>
          </Button>
        }
      />

      <div className="rounded-2xl border border-outline bg-white p-4">
        <div className="relative max-w-md">
          <LuSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-text" aria-hidden />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search destinations"
            aria-label="Search destinations"
            className="h-9 bg-white pl-9"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="p-4 pt-8">
            <EmptyState
              icon={<LuMapPin className="size-5" aria-hidden />}
              title={data.destinations.length === 0 ? "No destinations yet" : "No destinations match your search"}
              description="Create a destination to publish it on the website."
              action={
                <Button asChild className="rounded-full">
                  <Link href="/admin/destinations/new">New destination</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>Destination</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead className="text-right">Packages</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((destination) => (
                <TableRow key={destination.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <AppImage src={destination.coverUrl} alt="" className="hidden size-10 shrink-0 rounded-lg sm:block" />
                      <span className="font-medium whitespace-nowrap">{destination.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-text">{destination.region}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-text">{destination.slug}</TableCell>
                  <TableCell>
                    <PublishStatusBadge status={destination.status} />
                  </TableCell>
                  <TableCell className="text-sm">{destination.isFeatured ? "Yes" : "—"}</TableCell>
                  <TableCell className="text-right">{packageCount.get(destination.id) ?? 0}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap text-muted-text">
                    {formatDate(destination.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {destination.status === "PUBLISHED" ? (
                        <Button asChild variant="ghost" size="icon-sm" aria-label={`View ${destination.name} publicly`}>
                          <Link href={`/destinations/${destination.slug}`} target="_blank">
                            <LuExternalLink className="size-4" aria-hidden />
                          </Link>
                        </Button>
                      ) : null}
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/destinations/${destination.id}/edit`}>Edit</Link>
                      </Button>
                    </div>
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
