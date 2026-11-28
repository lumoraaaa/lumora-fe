import { Suspense } from "react";
import { AdminReviewsIndex } from "@/components/aftercare/admin-reviews-index";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;
export default function AdminReviewsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminReviewsIndex />
    </Suspense>
  );
}
