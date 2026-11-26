import type { Metadata } from "next";
import { AccountOverviewPage } from "@/components/account/account-overview";

// The account gate renders only after the client session is verified.
export const instant = false;

export const metadata: Metadata = {
  title: "Tài khoản của tôi | Lumora Studio",
};

export default function AccountPage() {
  return <AccountOverviewPage />;
}
