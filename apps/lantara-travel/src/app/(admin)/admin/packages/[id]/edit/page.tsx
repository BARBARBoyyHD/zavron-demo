"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { LuPackage } from "react-icons/lu";
import { PackageForm } from "@/components/admin/package-form";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { useDemoData } from "@/lib/store";

export default function EditPackagePage() {
  const params = useParams<{ id: string }>();
  const data = useDemoData();
  const pkg = data.packages.find((p) => p.id === params.id);

  if (!pkg) {
    return (
      <EmptyState
        icon={<LuPackage className="size-5" aria-hidden />}
        title="Package not found"
        description="It may have been removed when the demo data was reset."
        action={
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/admin/packages">Back to packages</Link>
          </Button>
        }
      />
    );
  }

  return <PackageForm key={pkg.id} pkg={pkg} />;
}
