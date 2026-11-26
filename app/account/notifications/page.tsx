import type { Metadata } from "next";
import { AccountNotifications } from "@/components/account/account-notifications";

// The account gate renders only after the client session is verified.
export const instant = false;

export const metadata: Metadata = { title: "Thông báo | Lumora Studio" };

export default function NotificationsPage() {
  return <AccountNotifications />;
}
