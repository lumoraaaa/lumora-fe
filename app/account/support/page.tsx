import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerSupportList } from "@/components/aftercare/customer-support";
import { LoadingState } from "@/components/workspace/states";

export const instant = false;
export const metadata: Metadata = { title: "Hỗ trợ | Lumora Studio" };
export default function SupportPage() {
  return (
    <Suspense fallback={<LoadingState variant="list" />}>
      <CustomerSupportList />
    </Suspense>
  );
}
