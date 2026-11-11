import { Suspense } from "react";
import { AdminCategoriesIndex } from "@/components/admin-categories-index";
import { Skeleton } from "@/components/ui/skeleton";

export default function CategoriesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminCategoriesIndex />
    </Suspense>
  );
}
