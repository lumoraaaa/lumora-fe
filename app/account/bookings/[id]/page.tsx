import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerBookingDetail } from "@/components/customer-booking-detail";
import { LoadingState } from "@/components/workspace/states";

// The account gate renders only after the client session is verified.
export const instant = false;

export const metadata: Metadata = {
  title: "Chi tiết lịch chụp | Lumora Studio",
};

async function DetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerBookingDetail id={id} />;
}

export default function MyBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LoadingState />}>
      <DetailContent params={params} />
    </Suspense>
  );
}
