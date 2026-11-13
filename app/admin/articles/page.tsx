import { Suspense } from "react";
import { AdminArticlesIndex } from "@/components/admin-articles-index";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;
export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminArticlesIndex />
    </Suspense>
  );
}
