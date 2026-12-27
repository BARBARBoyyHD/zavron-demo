"use client";

import { useState } from "react";
import { LuInbox, LuMail } from "react-icons/lu";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { InquiryStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { actorFrom, useSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { InquiryStatus } from "@/lib/types";

const filters: Array<{ value: InquiryStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "NEW", label: "New" },
  { value: "READ", label: "Read" },
  { value: "RESOLVED", label: "Resolved" },
];

export default function InquiriesPage() {
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);
  const [filter, setFilter] = useState<InquiryStatus | "all">("all");

  const inquiries = data.inquiries.filter(
    (inquiry) => filter === "all" || inquiry.status === filter,
  );

  const setStatus = (id: string, status: InquiryStatus) => {
    const result = store.setInquiryStatus(id, status, actor);
    if (!result.ok) toast.error(result.error);
    else toast.success(`Marked as ${status.toLowerCase()}`);
  };

  return (
    <>
      <PageHeader
        title="Contact inquiries"
        description="Messages submitted through the public contact form."
      />

      <div className="mb-4 inline-flex rounded-full border border-outline bg-white p-1" role="group" aria-label="Filter inquiries">
        {filters.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            aria-pressed={filter === option.value}
            className={
              filter === option.value
                ? "rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground"
                : "rounded-full px-3.5 py-1.5 text-xs font-semibold text-muted-text hover:text-foreground"
            }
          >
            {option.label}
            {option.value !== "all"
              ? ` (${data.inquiries.filter((i) => i.status === option.value).length})`
              : ""}
          </button>
        ))}
      </div>

      {inquiries.length === 0 ? (
        <EmptyState
          icon={<LuInbox className="size-5" aria-hidden />}
          title={data.inquiries.length === 0 ? "No inquiries yet" : "No inquiries with this status"}
          description="Messages from the contact form on the public website will appear here."
        />
      ) : (
        <ul className="space-y-4">
          {inquiries.map((inquiry) => (
            <li key={inquiry.id} className="rounded-2xl border border-outline bg-white p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-heading text-lg font-semibold">{inquiry.subject}</h3>
                    <InquiryStatusBadge status={inquiry.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-text">
                    {inquiry.name} ·{" "}
                    <a href={`mailto:${inquiry.email}`} className="text-primary hover:underline">
                      {inquiry.email}
                    </a>{" "}
                    · {formatDateTime(inquiry.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {inquiry.status === "NEW" ? (
                    <Button variant="outline" size="sm" onClick={() => setStatus(inquiry.id, "READ")}>
                      Mark read
                    </Button>
                  ) : null}
                  {inquiry.status !== "RESOLVED" ? (
                    <Button variant="outline" size="sm" onClick={() => setStatus(inquiry.id, "RESOLVED")}>
                      Mark resolved
                    </Button>
                  ) : null}
                  <Button asChild variant="ghost" size="sm">
                    <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: ${inquiry.subject}`)}`}>
                      <LuMail className="size-4" aria-hidden /> Reply
                    </a>
                  </Button>
                </div>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-foreground">
                {inquiry.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
