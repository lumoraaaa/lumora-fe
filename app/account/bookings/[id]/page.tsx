import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerBookingDetail } from "@/components/customer-booking-detail";
import { PrivateArea } from "@/components/private-area";

export const metadata: Metadata = {
  title: "Chi tiết đơn đặt lịch | Lumora Studio",
};

async function DetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <PrivateArea role="CUSTOMER" title="Chi tiết đơn đặt lịch">
      <CustomerBookingDetail id={id} />
    </PrivateArea>
  );
}

export default function MyBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-6 py-16 text-stone-600">
          Đang mở đơn đặt lịch…
        </main>
      }
    >
      <DetailContent params={params} />
    </Suspense>
  );
}
