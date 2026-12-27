"use client";

import { useMemo, useState } from "react";
import { LuScrollText, LuSearch } from "react-icons/lu";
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
import { formatDateTime } from "@/lib/format";
import { useDemoData } from "@/lib/store";

const PAGE_SIZE = 15;

function actionLabel(action: string): string {
  return action
    .split(".")
    .map((part) => part.replace(/_/g, " "))
    .join(" · ");
}

export default function AdminAuditLogsPage() {
  const data = useDemoData();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...data.auditLogs]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((entry) =>
        !needle
          ? true
          : `${entry.actorName} ${entry.action} ${entry.entityType} ${entry.entityId}`
              .toLowerCase()
              .includes(needle),
      );
  }, [data.auditLogs, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <>
      <PageHeader
        title="Audit logs"
        description="Sign-ins, status changes, payments, content publications and settings updates. Passwords and tokens are never recorded."
      />

      <div className="rounded-2xl border border-outline bg-white p-4">
        <div className="relative max-w-md">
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
            placeholder="Search actor, action or entity"
            aria-label="Search audit logs"
            className="h-9 bg-white pl-9"
          />
        </div>

        {rows.length === 0 ? (
          <div className="p-4 pt-8">
            <EmptyState
              icon={<LuScrollText className="size-5" aria-hidden />}
              title={data.auditLogs.length === 0 ? "No activity recorded" : "No entries match your search"}
              description="Actions performed in the admin workspace are recorded here."
            />
          </div>
        ) : (
          <>
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((entry) => {
                  const details = Object.entries(entry.metadata)
                    .filter(([, value]) => value !== null && value !== "")
                    .map(([key, value]) => `${key.replace(/_/g, " ")}: ${String(value)}`);
                  return (
                    <TableRow key={entry.id}>
                      <TableCell className="text-xs whitespace-nowrap text-muted-text">
                        {formatDateTime(entry.createdAt)}
                      </TableCell>
                      <TableCell className="font-medium whitespace-nowrap">{entry.actorName}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px]">
                          {actionLabel(entry.action)}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap text-muted-text">
                        {entry.entityType}
                        {entry.entityId ? ` · ${entry.entityId.slice(0, 14)}` : ""}
                      </TableCell>
                      <TableCell className="text-xs text-muted-text">
                        {details.length > 0 ? details.join(" · ") : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-text">
              <p>
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  Previous
                </Button>
                <span className="text-xs">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage(currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
