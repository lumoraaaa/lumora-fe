import { Suspense } from "react";
import { SandboxCheckout } from "@/components/sandbox-checkout";

export const instant = false;

export default function SandboxPaymentPage() {
  return (
    <Suspense
      fallback={<main className="p-8">Đang mở trang thanh toán sandbox…</main>}
    >
      <SandboxCheckout />
    </Suspense>
  );
}
