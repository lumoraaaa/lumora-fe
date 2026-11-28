import { Suspense } from "react";
import { MediaManager } from "@/components/media-manager";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <MediaManager mode="staff" />
    </Suspense>
  );
}
