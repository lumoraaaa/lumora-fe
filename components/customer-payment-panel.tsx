"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, vnd } from "@/lib/api";
import {
  formatVietnamDateTime,
  type CustomerBooking,
} from "@/lib/customer-bookings";
import {
  paymentMethodLabels,
  paymentStatusLabels,
  type DepositCheckout,
  type PaymentSummary,
} from "@/lib/payments";

export function CustomerPaymentPanel({
  booking,
  onChanged,
}: {
  booking: CustomerBooking;
  onChanged: () => void;
}) {
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [checkout, setCheckout] = useState<DepositCheckout | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const result = await api<PaymentSummary>(
        `/bookings/${booking.id}/payments`,
      );
      setSummary(result);
      setError("");
      onChanged();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không tải được thanh toán.",
      );
    }
  }, [booking.id, onChanged]);

  useEffect(() => {
    const controller = new AbortController();
    void api<PaymentSummary>(`/bookings/${booking.id}/payments`, {
      signal: controller.signal,
    })
      .then((result) => {
        setSummary(result);
        onChanged();
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được thanh toán.",
          );
      });
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      controller.abort();
      window.removeEventListener("focus", onFocus);
    };
  }, [booking.id, onChanged, refresh]);

  async function startDeposit() {
    setBusy(true);
    setError("");
    try {
      const created = await api<DepositCheckout>(
        `/bookings/${booking.id}/payments/deposit`,
        {
          method: "POST",
        },
      );
      setCheckout(created);
      await refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Không tạo được yêu cầu thanh toán.",
      );
    } finally {
      setBusy(false);
    }
  }

  const canPay =
    booking.status === "PENDING_DEPOSIT" ||
    (booking.status === "RESCHEDULE_REQUESTED" &&
      booking.rescheduleRequests.some(
        (request) =>
          request.status === "PENDING" &&
          request.previousStatus === "PENDING_DEPOSIT",
      ));

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">Thanh toán</h2>
          <p className="mt-1 text-sm text-stone-600">
            Còn lại {vnd(summary?.remainingVnd ?? booking.priceSnapshotVnd)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          className="text-sm text-amber-800 hover:underline"
        >
          Cập nhật trạng thái
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}
      {canPay && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium">
            Tiền cọc: {vnd(booking.depositSnapshotVnd)}
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Giữ chỗ đến{" "}
            {booking.holdExpiresAt
              ? formatVietnamDateTime(booking.holdExpiresAt)
              : "khi hết hạn"}
            . Thanh toán sandbox chỉ dùng để kiểm thử; chưa chuyển tiền thật.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void startDeposit()}
            className="mt-4 rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Đang tạo…" : "Tạo yêu cầu thanh toán cọc"}
          </button>
        </div>
      )}
      {checkout && (
        <div className="mt-5 flex flex-wrap items-center gap-5 rounded-xl border p-4">
          <Image
            src={checkout.qrDataUrl}
            alt="Mã QR mở trang thanh toán sandbox"
            width={180}
            height={180}
            unoptimized
          />
          <div className="space-y-2 text-sm">
            <p className="font-medium">
              Quét QR hoặc mở trang sandbox để thanh toán thử.
            </p>
            <p className="text-stone-600">
              Mở QR chưa làm đơn thành đã thanh toán.
            </p>
            <Link
              href={checkout.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-md bg-stone-900 px-4 py-2 text-white hover:bg-stone-700"
            >
              Mở trang thanh toán
            </Link>
          </div>
        </div>
      )}
      {summary && summary.payments.length > 0 && (
        <ul className="mt-5 divide-y border-y text-sm">
          {summary.payments.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3"
            >
              <div>
                <p className="font-medium">
                  {payment.kind === "DEPOSIT"
                    ? "Tiền cọc"
                    : "Thanh toán còn lại"}{" "}
                  · {paymentStatusLabels[payment.status]}
                </p>
                <p className="mt-1 text-stone-500">
                  {paymentMethodLabels[payment.method]} ·{" "}
                  {formatVietnamDateTime(payment.createdAt)}
                </p>
              </div>
              <p className="font-semibold">
                {vnd(payment.receivedVnd || payment.amountVnd)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
