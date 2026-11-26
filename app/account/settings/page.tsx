import type { Metadata } from "next";
import { AccountSettings } from "@/components/account/account-settings";

// The account gate renders only after the client session is verified.
export const instant = false;

export const metadata: Metadata = { title: "Hồ sơ & bảo mật | Lumora Studio" };

export default function SettingsPage() {
  return <AccountSettings />;
}
