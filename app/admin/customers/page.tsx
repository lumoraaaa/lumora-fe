import { Suspense } from "react";
import { AdminCustomersIndex } from "@/components/admin-customers-index";
import { Skeleton } from "@/components/ui/skeleton";

// The admin auth gate omits this page until the client session is verified.
export const instant = false;

export default function CustomersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminCustomersIndex />
    </Suspense>
  );
}
