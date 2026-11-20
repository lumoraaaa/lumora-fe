import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerBookingPage } from "@/components/customer-booking-page";

export const metadata: Metadata = {
  title: "Đặt lịch chụp | Lumora Studio",
  description:
    "Chọn dịch vụ, gói chụp, địa điểm và khung giờ tại Lumora Studio.",
};

async function BookingContent({
  searchParams,
}: {
  searchParams: Promise<{ package?: string; date?: string }>;
}) {
  const query = await searchParams;
  return (
    <CustomerBookingPage initialSlug={query.package} initialDate={query.date} />
  );
}

export default function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string; date?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-[70vh] bg-[#090b12] px-5 py-20 text-center text-white/60">
          Đang mở trang đặt lịch…
        </main>
      }
    >
      <BookingContent searchParams={searchParams} />
    </Suspense>
  );
}
