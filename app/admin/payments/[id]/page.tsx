import { Suspense } from "react";
import { AdminPaymentDetail } from "@/components/admin-payment-detail";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminPaymentDetail id={id} />;
}

export default function AdminPaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <Content params={params} />
    </Suspense>
  );
}
