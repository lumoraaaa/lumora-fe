import type { Metadata } from "next";
import { CustomerBookingList } from "@/components/customer-booking-list";
import { PrivateArea } from "@/components/private-area";

export const metadata: Metadata = {
  title: "Đơn đặt lịch của tôi | Lumora Studio",
};

export default function MyBookingsPage() {
  return (
    <PrivateArea role="CUSTOMER" title="Đơn đặt lịch của tôi">
      <CustomerBookingList />
    </PrivateArea>
  );
}
