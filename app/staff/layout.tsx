import { Suspense, type ReactNode } from "react";
import { StaffShell } from "@/components/staff-shell";

export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<div className="lm-site lm-surface min-h-svh" aria-busy />}
    >
      <StaffShell>{children}</StaffShell>
    </Suspense>
  );
}
