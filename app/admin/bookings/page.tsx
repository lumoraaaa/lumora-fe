import { Suspense } from "react";
import { ShootsIndex } from "@/components/shoots-index";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;
export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ShootsIndex mode="admin" />
    </Suspense>
  );
}
