import { Suspense } from "react";
import { AdminPhotographerEditor } from "@/components/admin-photographer-editor";
import { Skeleton } from "@/components/ui/skeleton";
export default async function EditPhotographerPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AdminPhotographerEditor photographerId={id} />
    </Suspense>
  );
}
