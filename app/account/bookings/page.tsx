import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerBookingList } from "@/components/customer-booking-list";
import { LoadingState } from "@/components/workspace/states";

// The account gate renders only after the client session is verified.
export const instant = false;

export const metadata: Metadata = {
  title: "Lịch chụp của tôi | Lumora Studio",
};

export default function MyBookingsPage() {
  return (
    <Suspense fallback={<LoadingState variant="list" />}>
      <CustomerBookingList />
    </Suspense>
  );
}
