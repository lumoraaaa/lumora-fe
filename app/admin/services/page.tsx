import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminPackagesIndex } from "@/components/admin-packages-index";
import { Skeleton } from "@/components/ui/skeleton";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  if (params.tab === "categories" || params.tab === "packages") {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key === "tab" || value === undefined) continue;
      for (const entry of Array.isArray(value) ? value : [value]) {
        query.append(key, entry);
      }
    }
    const path =
      params.tab === "categories"
        ? "/admin/services/categories"
        : "/admin/services";
    redirect(query.size ? `${path}?${query}` : path);
  }

  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminPackagesIndex />
    </Suspense>
  );
}
