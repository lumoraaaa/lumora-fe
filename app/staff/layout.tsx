import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin-shell";
import { Skeleton } from "@/components/ui/skeleton";

export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Skeleton className="m-8 h-96 w-[calc(100%-4rem)]" />}>
      <AdminShell role="PHOTOGRAPHER">{children}</AdminShell>
    </Suspense>
  );
}
