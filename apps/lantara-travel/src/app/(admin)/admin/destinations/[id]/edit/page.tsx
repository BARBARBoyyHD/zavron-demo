"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { LuMapPin } from "react-icons/lu";
import { DestinationForm } from "@/components/admin/destination-form";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { useDemoData } from "@/lib/store";

export default function EditDestinationPage() {
  const params = useParams<{ id: string }>();
  const data = useDemoData();
  const destination = data.destinations.find((d) => d.id === params.id);

  if (!destination) {
    return (
      <EmptyState
        icon={<LuMapPin className="size-5" aria-hidden />}
        title="Destination not found"
        description="It may have been removed when the demo data was reset."
        action={
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/admin/destinations">Back to destinations</Link>
          </Button>
        }
      />
    );
  }

  return <DestinationForm key={destination.id} destination={destination} />;
}
