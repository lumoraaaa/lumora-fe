import { Suspense } from "react";
import { AdminPhotographersIndex } from "@/components/admin-photographers-index";
import { Skeleton } from "@/components/ui/skeleton";

// The admin auth gate omits this page until the client session is verified.
export const instant = false;

export default function PhotographersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminPhotographersIndex />
    </Suspense>
  );
}
