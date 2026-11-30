import { Suspense } from "react";
import { AdminMembersIndex } from "@/components/members/admin-members-index";
import { Skeleton } from "@/components/ui/skeleton";

// The admin auth gate omits this page until the client session is verified.
export const instant = false;

export default function MembersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminMembersIndex />
    </Suspense>
  );
}
