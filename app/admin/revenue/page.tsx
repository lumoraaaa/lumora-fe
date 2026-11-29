import { Suspense } from "react";
import { AdminRevenue } from "@/components/admin-revenue";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;

export default function RevenuePage() {
  return <Suspense fallback={<Skeleton className="h-96 w-full" />}><AdminRevenue /></Suspense>;
}
