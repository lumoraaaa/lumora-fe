import { Suspense } from "react";
import { PortfolioIndex } from "@/components/portfolio-index";
import { Skeleton } from "@/components/ui/skeleton";
export const instant = false;
export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <PortfolioIndex mode="staff" />
    </Suspense>
  );
}
