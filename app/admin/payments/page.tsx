import { Suspense } from "react";
import { AdminPaymentsIndex } from "@/components/admin-payments-index";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminPaymentsIndex />
    </Suspense>
  );
}
