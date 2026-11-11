import { SetPasswordForm } from "@/components/set-password-form";
import { AuthShell } from "@/components/auth-shell";
import { Suspense } from "react";

async function ResetContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <SetPasswordForm token={token} />;
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <AuthShell
          title="Mật khẩu mới"
          subtitle="Đang tải biểu mẫu đặt lại mật khẩu…"
        >
          <div className="h-24 animate-pulse rounded-md bg-white/5" />
        </AuthShell>
      }
    >
      <ResetContent searchParams={searchParams} />
    </Suspense>
  );
}
