"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, vnd } from "@/lib/api";
import { paymentStatusLabels, type PaymentStatus } from "@/lib/payments";

type SandboxPayment = {
  id: string;
  bookingId: string;
  amountVnd: number;
  kind: "DEPOSIT" | "FINAL";
  status: PaymentStatus;
  bookingCode: string | null;
  packageName: string | null;
  expiresAt: string | null;
};

export function SandboxCheckout() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [payment, setPayment] = useState<SandboxPayment | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void api<SandboxPayment>(
      `/sandbox/payments/${id}?token=${encodeURIComponent(token)}`,
      { signal: controller.signal },
    )
      .then(setPayment)
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được thanh toán.",
          );
      });
    return () => controller.abort();
  }, [id, token]);

  async function complete() {
    setBusy(true);
    setError("");
    try {
      await api(`/sandbox/payments/${id}/complete`, {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      setPayment(
        await api<SandboxPayment>(
          `/sandbox/payments/${id}?token=${encodeURIComponent(token)}`,
        ),
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Không hoàn tất được thanh toán thử.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-12 text-stone-900">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
          Lumora Studio · Sandbox
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight">
          {payment?.kind === "FINAL" ? "Thanh toán buổi chụp thử" : "Thanh toán cọc đơn cũ"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          Trang này chỉ mô phỏng kết quả từ nhà cung cấp thanh toán. Không có
          tiền thật được chuyển.
        </p>
        {payment ? (
          <div className="mt-6 space-y-4">
            <dl className="divide-y rounded-xl border px-4 text-sm">
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-stone-500">Mã đơn</dt>
                <dd className="font-medium">{payment.bookingCode}</dd>
              </div>
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-stone-500">Gói chụp</dt>
                <dd className="text-right font-medium">
                  {payment.packageName}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-stone-500">{payment.kind === "FINAL" ? "Toàn bộ giá buổi chụp" : "Tiền cọc"}</dt>
                <dd className="font-semibold">{vnd(payment.amountVnd)}</dd>
              </div>
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-stone-500">Trạng thái</dt>
                <dd className="font-medium">
                  {paymentStatusLabels[payment.status]}
                </dd>
              </div>
            </dl>
            {payment.status === "PENDING" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void complete()}
                className="w-full rounded-md bg-stone-900 px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
              >
                {busy ? "Đang xử lý…" : "Mô phỏng thanh toán thành công"}
              </button>
            )}
            {payment.status === "SUCCEEDED" && (
              <p
                role="status"
                className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
              >
                Đã xác minh khoản thanh toán. Quay lại đơn để xem trạng thái mới.
              </p>
            )}
          </div>
        ) : !error ? (
          <p role="status" className="mt-6 text-sm text-stone-500">
            Đang tải yêu cầu…
          </p>
        ) : null}
        {error && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <Link
          href={
            payment
              ? `/account/bookings/${payment.bookingId}`
              : "/account/bookings"
          }
          className="mt-6 inline-flex text-sm text-amber-800 hover:underline"
        >
          ← Đơn đặt lịch của tôi
        </Link>
      </div>
    </main>
  );
}
