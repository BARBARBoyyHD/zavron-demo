"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LuExternalLink, LuPackage, LuPlus, LuSearch, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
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
import { actorFrom, useSession } from "@/lib/auth";
import { formatDate, formatRupiah } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { TravelPackage } from "@/lib/types";

export default function AdminPackagesPage() {
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<TravelPackage | null>(null);

  const destinationName = useMemo(
    () => new Map(data.destinations.map((d) => [d.id, d.name])),
    [data.destinations],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.packages
      .filter((pkg) =>
        !needle
          ? true
          : `${pkg.name} ${pkg.slug} ${destinationName.get(pkg.destinationId) ?? ""}`
              .toLowerCase()
              .includes(needle),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [data.packages, destinationName, query]);

  const handleDelete = () => {
    if (!deleteTarget) return;
    const result = store.deletePackage(deleteTarget.id, actor);
    if (!result.ok) toast.error(result.error);
    else toast.success("Package deleted");
    setDeleteTarget(null);
  };

  return (
    <>
      <PageHeader
        title="Travel packages"
        description="Itineraries, pricing and publication state for every trip."
        actions={
          <Button asChild size="sm" className="rounded-full px-4">
            <Link href="/admin/packages/new">
              <LuPlus className="size-4" aria-hidden /> New package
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
            placeholder="Search packages"
            aria-label="Search packages"
            className="h-9 bg-white pl-9"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="p-4 pt-8">
            <EmptyState
              icon={<LuPackage className="size-5" aria-hidden />}
              title={data.packages.length === 0 ? "No packages yet" : "No packages match your search"}
              description="Create a package to make it bookable on the website."
              action={
                <Button asChild className="rounded-full">
                  <Link href="/admin/packages/new">New package</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>Package</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="text-right">Price / person</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((pkg) => (
                <TableRow key={pkg.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <AppImage src={pkg.coverUrl} alt="" className="hidden size-10 shrink-0 rounded-lg sm:block" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{pkg.name}</p>
                        <p className="truncate font-mono text-[11px] text-muted-text">{pkg.slug}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{destinationName.get(pkg.destinationId) ?? "—"}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-text">
                    {pkg.durationDays}D / {pkg.durationNights}N
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    {pkg.pricePerPerson != null ? formatRupiah(pkg.pricePerPerson) : "On request"}
                  </TableCell>
                  <TableCell>
                    <PublishStatusBadge status={pkg.status} />
                  </TableCell>
                  <TableCell className="text-sm">{pkg.isFeatured ? "Yes" : "—"}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap text-muted-text">
                    {formatDate(pkg.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-0.5">
                      {pkg.status === "PUBLISHED" ? (
                        <Button asChild variant="ghost" size="icon-sm" aria-label={`View ${pkg.name} publicly`}>
                          <Link href={`/packages/${pkg.slug}`} target="_blank">
                            <LuExternalLink className="size-4" aria-hidden />
                          </Link>
                        </Button>
                      ) : null}
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/packages/${pkg.id}/edit`}>Edit</Link>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive"
                        onClick={() => setDeleteTarget(pkg)}
                        aria-label={`Delete ${pkg.name}`}
                      >
                        <LuTrash2 className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete ${deleteTarget?.name ?? "package"}?`}
        description="Deleting is only allowed when the package has no bookings. Otherwise archive it instead."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </>
  );
}
