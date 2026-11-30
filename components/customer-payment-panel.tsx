"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, vnd } from "@/lib/api";
import {
  formatVietnamDateTime,
  type CustomerBooking,
} from "@/lib/customer-bookings";
import {
  paymentMethodLabels,
  paymentStatusLabels,
  refundStatusLabels,
  type PaymentCheckout,
  type PaymentSummary,
  type RefundAccount,
} from "@/lib/payments";
import { TransferInstructions } from "@/components/transfer-instructions";
import {
  emptyRefundAccount,
  isRefundAccountComplete,
  RefundAccountFields,
} from "@/components/refund-account-fields";

const POLL_MS = 5_000;

/** Seconds until `until`, ticking every second; null when there is no deadline. */
function useCountdown(until: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [until]);
  if (!until) return null;
  return Math.max(0, Math.floor((new Date(until).getTime() - now) / 1000));
}

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function signature(summary: PaymentSummary | null) {
  return (
    summary?.payments
      .map(
        (payment) =>
          `${payment.id}:${payment.status}:${payment.refunds
            .map((refund) => refund.status)
            .join(",")}`,
      )
      .join("|") ?? ""
  );
}

export function CustomerPaymentPanel({
  booking,
  onChanged,
}: {
  booking: CustomerBooking;
  onChanged: () => void;
}) {
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [checkout, setCheckout] = useState<PaymentCheckout | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [account, setAccount] = useState<RefundAccount>(emptyRefundAccount);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountMessage, setAccountMessage] = useState("");
  const lastSignature = useRef("");

  const apply = useCallback(
    (result: PaymentSummary) => {
      setSummary(result);
      const next = signature(result);
      if (lastSignature.current && next !== lastSignature.current) onChanged();
      lastSignature.current = next;
    },
    [onChanged],
  );

  const refresh = useCallback(async () => {
    try {
      apply(await api<PaymentSummary>(`/bookings/${booking.id}/payments`));
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không tải được thanh toán.",
      );
    }
  }, [apply, booking.id]);

  useEffect(() => {
    const controller = new AbortController();
    void api<PaymentSummary>(`/bookings/${booking.id}/payments`, {
      signal: controller.signal,
    })
      .then(apply)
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
  }, [apply, booking.id, refresh]);

  const pendingTransfer = summary?.payments.find(
    (payment) =>
      payment.method === "SEPAY" &&
      payment.status === "PENDING" &&
      payment.transfer,
  );
  const pendingRefunds =
    summary?.payments.flatMap((payment) =>
      payment.refunds.filter((refund) => refund.status === "PENDING"),
    ) ?? [];
  const refundNeedsAccount = pendingRefunds.some(
    (refund) => !refund.recipientAccountNumber,
  );

  const canPay = booking.status === "PENDING_PAYMENT";
  // SePay confirms by webhook; poll while a transfer or refund is outstanding.
  const waiting =
    !!pendingTransfer ||
    canPay ||
    (booking.status === "SHOT" && (summary?.remainingVnd ?? 0) > 0) ||
    summary?.payments.some((payment) => payment.status === "PENDING") ||
    pendingRefunds.length > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [refresh, waiting]);

  async function startPrepayment() {
    setBusy(true);
    setError("");
    try {
      const created = await api<PaymentCheckout>(
        `/bookings/${booking.id}/payments/prepay`,
        { method: "POST" },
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

  async function saveAccount() {
    if (!isRefundAccountComplete(account) || accountBusy) return;
    setAccountBusy(true);
    setAccountMessage("");
    try {
      await api(`/bookings/${booking.id}/refund-account`, {
        method: "PUT",
        body: JSON.stringify(account),
      });
      setAccountOpen(false);
      setAccountMessage("Đã lưu tài khoản nhận hoàn tiền.");
      await refresh();
    } catch (cause) {
      setAccountMessage(
        cause instanceof Error ? cause.message : "Không lưu được tài khoản.",
      );
    } finally {
      setAccountBusy(false);
    }
  }

  const sepay = summary?.provider === "SEPAY";
  const transfer = pendingTransfer?.transfer ?? checkout?.transfer ?? null;
  const pendingPayment = summary?.payments.find(
    (payment) => payment.status === "PENDING",
  );
  const sandbox =
    (checkout?.checkoutUrl && checkout.qrDataUrl ? checkout : null) ??
    (pendingPayment?.checkoutUrl && pendingPayment.qrDataUrl
      ? pendingPayment
      : null);
  const secondsLeft = useCountdown(canPay ? booking.holdExpiresAt : null);

  return (
    <section className="rounded-[20px] border border-[#ded3bf] bg-[#fffaf0] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
            Thanh toán
          </h2>
          <p className="mt-1 text-sm text-[#2f2117]/70">
            Còn lại {vnd(summary?.remainingVnd ?? booking.priceSnapshotVnd)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          className="text-sm text-[#8e6126] hover:underline"
        >
          Cập nhật trạng thái
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-[#b42318]">
          {error}
        </p>
      )}
      {canPay && (
        <div className="mt-5 rounded-xl border border-[#f1cf9b] bg-[#fff1dc] p-4">
          <p className="text-sm font-medium">
            Thanh toán {vnd(booking.priceSnapshotVnd)} để giữ lịch
            {secondsLeft !== null && (
              <>
                {" "}
                · còn{" "}
                <span className="tabular-nums">
                  {formatCountdown(secondsLeft)}
                </span>
              </>
            )}
          </p>
          <p className="mt-1 text-sm text-[#2f2117]/70">
            Lumora giữ khung giờ đến{" "}
            {booking.holdExpiresAt
              ? formatVietnamDateTime(booking.holdExpiresAt)
              : "khi hết thời gian chờ"}
            ; quá hạn chưa thanh toán, đơn tự hủy.{" "}
            {sepay
              ? "Chuyển khoản qua VietQR; lịch được xác nhận tự động khi ngân hàng báo có."
              : "Thanh toán sandbox chỉ dùng để kiểm thử; chưa chuyển tiền thật."}
          </p>
          {!transfer && !sandbox && (
            <button
              type="button"
              disabled={busy || secondsLeft === 0}
              onClick={() => void startPrepayment()}
              className="mt-4 rounded-full bg-[#8e6126] px-4 py-2.5 text-sm font-medium text-[#f9f7f1] disabled:opacity-50"
            >
              {busy ? "Đang tạo mã…" : "Lấy mã QR thanh toán"}
            </button>
          )}
        </div>
      )}
      {(canPay || pendingPayment) && transfer && (
        <div className="mt-5 space-y-3">
          <TransferInstructions
            transfer={transfer}
            title="Quét mã bằng ứng dụng ngân hàng để thanh toán toàn bộ"
            note={
              canPay
                ? `Giữ nguyên nội dung chuyển khoản để hệ thống nhận diện. Hãy chuyển trước ${
                    booking.holdExpiresAt
                      ? formatVietnamDateTime(booking.holdExpiresAt)
                      : "khi hết thời gian giữ lịch"
                  }; tiền đến sau thời hạn sẽ được hoàn lại, không giữ lại lịch.`
                : "Giữ nguyên nội dung chuyển khoản; hệ thống tự xác nhận khi ngân hàng báo có."
            }
          />
          <p role="status" className="text-sm text-[#2f2117]/70">
            Đang chờ ngân hàng xác nhận… Trang tự cập nhật mỗi vài giây.
          </p>
        </div>
      )}
      {sandbox && (
        <div className="mt-5 flex flex-wrap items-center gap-5 rounded-xl border p-4">
          <Image
            src={sandbox.qrDataUrl!}
            alt="Mã QR mở trang thanh toán sandbox"
            width={180}
            height={180}
            unoptimized
          />
          <div className="space-y-2 text-sm">
            <p className="font-medium">
              Quét QR hoặc mở trang sandbox để thanh toán thử.
            </p>
            <p className="text-[#2f2117]/70">
              Mở QR chưa làm đơn thành đã thanh toán.
            </p>
            <Link
              href={sandbox.checkoutUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-full bg-[#8e6126] px-4 py-2 text-[#f9f7f1] hover:bg-[#7a5220]"
            >
              Mở trang thanh toán
            </Link>
          </div>
        </div>
      )}
      {booking.status === "SHOT" &&
        !pendingPayment &&
        (summary?.remainingVnd ?? 1) > 0 && (
          <p className="mt-5 rounded-xl border border-[#ded3bf] bg-white p-4 text-sm text-[#2f2117]/70">
            Buổi chụp đã xong. Studio hoặc nhiếp ảnh gia sẽ mở mã QR để bạn
            thanh toán toàn bộ giá gói.
          </p>
        )}
      {pendingRefunds.length > 0 && (
        <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm">
          <p className="font-medium">
            Studio đang hoàn{" "}
            {vnd(pendingRefunds.reduce((sum, item) => sum + item.amountVnd, 0))}{" "}
            cho bạn.
          </p>
          {refundNeedsAccount ? (
            <p className="mt-1 text-[#2f2117]/80">
              Vui lòng cung cấp tài khoản ngân hàng để studio chuyển tiền.
            </p>
          ) : (
            <p className="mt-1 text-[#2f2117]/80">
              Nhận tại {pendingRefunds[0].recipientBankCode} ·{" "}
              {pendingRefunds[0].recipientAccountNumber} ·{" "}
              {pendingRefunds[0].recipientAccountName}. Trạng thái tự cập nhật
              khi ngân hàng báo chuyển thành công.
            </p>
          )}
          {accountOpen || refundNeedsAccount ? (
            <div className="mt-4 max-w-md space-y-3">
              <RefundAccountFields
                idPrefix="pending-refund"
                value={account}
                onChange={setAccount}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!isRefundAccountComplete(account) || accountBusy}
                  onClick={() => void saveAccount()}
                  className="rounded-full bg-[#8e6126] px-4 py-2 text-sm font-medium text-[#f9f7f1] disabled:opacity-50"
                >
                  {accountBusy ? "Đang lưu…" : "Lưu tài khoản"}
                </button>
                {!refundNeedsAccount && (
                  <button
                    type="button"
                    onClick={() => setAccountOpen(false)}
                    className="rounded-full border border-[#ded3bf] px-4 py-2 text-sm"
                  >
                    Hủy
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="mt-3 text-[#8e6126] hover:underline"
            >
              Đổi tài khoản nhận
            </button>
          )}
          {accountMessage && (
            <p role="status" className="mt-2 text-[#2f2117]/80">
              {accountMessage}
            </p>
          )}
        </div>
      )}
      {summary && summary.payments.length > 0 && (
        <ul className="mt-5 divide-y border-y text-sm">
          {summary.payments.map((payment) => (
            <li key={payment.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">
                    {payment.kind === "PREPAY"
                      ? "Thanh toán ngay khi đặt"
                      : "Thanh toán sau buổi chụp"}{" "}
                    · {paymentStatusLabels[payment.status]}
                  </p>
                  <p className="mt-1 text-[#2f2117]/60">
                    {paymentMethodLabels[payment.method]} ·{" "}
                    {formatVietnamDateTime(payment.createdAt)}
                  </p>
                </div>
                <p className="font-semibold">
                  {vnd(payment.receivedVnd || payment.amountVnd)}
                </p>
              </div>
              {payment.refunds.map((refund) => (
                <div
                  key={refund.id}
                  className="mt-2 flex flex-wrap justify-between gap-2 rounded-lg bg-[#f9f7f1] px-3 py-2 text-[#2f2117]/80"
                >
                  <span>
                    Hoàn tiền · {refundStatusLabels[refund.status]}
                    {refund.completedAt
                      ? ` · ${formatVietnamDateTime(refund.completedAt)}`
                      : ""}
                  </span>
                  <span className="font-medium">−{vnd(refund.amountVnd)}</span>
                </div>
              ))}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
