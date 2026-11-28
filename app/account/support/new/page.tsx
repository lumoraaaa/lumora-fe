import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerSupportNew } from "@/components/aftercare/customer-support";
import { LoadingState } from "@/components/workspace/states";

export const instant = false;
export const metadata: Metadata = {
  title: "Gửi yêu cầu hỗ trợ | Lumora Studio",
};
export default function NewSupportPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <CustomerSupportNew />
    </Suspense>
  );
}
