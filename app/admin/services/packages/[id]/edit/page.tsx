import { Suspense } from "react";
import { AdminPackageEditor } from "@/components/admin-package-editor";
import { Skeleton } from "@/components/ui/skeleton";
export default async function EditPackagePage({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminPackageEditor packageId={id} />
    </Suspense>
  );
}
