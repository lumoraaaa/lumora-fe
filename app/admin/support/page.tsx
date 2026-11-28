import { Suspense } from "react";
import { AdminSupportIndex } from "@/components/aftercare/admin-support-index";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;
export default function AdminSupportPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminSupportIndex />
    </Suspense>
  );
}
