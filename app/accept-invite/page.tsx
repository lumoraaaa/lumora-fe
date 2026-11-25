import { SetPasswordForm } from "@/components/set-password-form";
import { AuthShell } from "@/components/auth-shell";
import { Suspense } from "react";

async function InviteContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <SetPasswordForm token={token} invite />;
}

export default function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <AuthShell title="Tham gia Lumora" subtitle="Đang tải lời mời…">
          <div className="h-24 animate-pulse rounded-xl bg-[#ded3bf]/40" />
        </AuthShell>
      }
    >
      <InviteContent searchParams={searchParams} />
    </Suspense>
  );
}
